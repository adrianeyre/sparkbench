import { describe, expect, it } from 'vitest';
import {
  esp32Board,
  esp32s3Board,
  picoBoard,
  picoWBoard,
  type ComponentDefinition,
} from '../model';
import { WIFI_JOIN_TIME } from './bus';
import type { DigitalMessage } from './digital';
import { compilePython, REPL_GREETING } from './python';
import { Run } from './run';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * MicroPython on the ESP32-style board (#226), and the Pico W- and
 * ESP32-S3-style boards (#228), in step with the solver: `machine`, `neopixel`,
 * `network` and `urequests` on real Pins and the pretend network (ADR-0064).
 */

function grounds(definition: ComponentDefinition): Record<string, string> {
  return Object.fromEntries(
    definition.pins
      .filter((p) => p.nameKey === 'pin.ground' || /^GND/.test(p.id) || p.id === 'AGND')
      .map((p) => [p.id, '0']),
  );
}

function board(
  definition: ComponentDefinition,
  program: string | undefined,
  pins: Readonly<Record<string, string>> = {},
  options: { id?: string; language?: 'c' | 'python' } = {},
): Part {
  return {
    id: options.id ?? 'b',
    definition,
    pins: { ...grounds(definition), '3V3': `${options.id ?? 'b'}:3v3`, ...pins },
    program,
    programLanguage: options.language ?? 'python',
  };
}

function simulate(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = []) {
  return new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
}

const serialOf = (messages: readonly DigitalMessage[], component = 'b') =>
  messages
    .flatMap((m) => (m.type === 'serial' && m.component === component ? [m.text] : []))
    .join('')
    // What the Program printed, not the REPL that starts once it ends (ADR-0083).
    .split(REPL_GREETING)[0]!;

/** What a Python Program prints in `seconds` on a board. */
function printed(
  definition: ComponentDefinition,
  program: string,
  seconds = 0.05,
  pins: Readonly<Record<string, string>> = {},
  extra: Parameters<typeof partsNetlist>[1] = [],
) {
  const sim = simulate([board(definition, program, pins)], extra);
  sim.advance(seconds);
  const messages = sim.takeMessages().messages;
  return { text: serialOf(messages), messages, sim };
}

const ledLit = (sim: TransientSimulation, id = 'b') =>
  Math.abs(sim.values().elements[`${id}/ledL`]?.current ?? 0) > 1e-3;

/** A 10 kΩ divider from the board's 3.3 V rail: 1.65 V on `node`. */
const halfSupply = (node: string, id = 'b') => [
  R('top', `${id}:3v3`, node, 10_000),
  R('bottom', node, '0', 10_000),
];

describe('MicroPython on the ESP32-style board (#226)', () => {
  it('takes C and MicroPython, C first so older saves stay C', () => {
    expect(esp32Board.board?.languages).toEqual(['c', 'python']);
    expect(esp32Board.program && typeof esp32Board.program === 'object').toBe(true);
  });

  it('its default MicroPython Program blinks the blue LED on GPIO 2', () => {
    const sim = simulate([board(esp32Board, undefined)]);
    sim.advance(0.25);
    expect(ledLit(sim)).toBe(true);
    sim.advance(0.75);
    expect(ledLit(sim)).toBe(false);
  });

  it('ADC: read() is 0–4095 at the attenuation set, read_u16() and width() too', () => {
    const program = `from machine import ADC, Pin
adc = ADC(Pin(34))
print(adc.read())
adc.atten(ADC.ATTN_11DB)
print(adc.read())
print(adc.read_u16())
adc.width(ADC.WIDTH_10BIT)
print(adc.read())
print(ADC(Pin(35), atten=ADC.ATTN_6DB).read())
`;
    const { text } = printed(esp32Board, program, 0.02, { D34: 'a', D35: 'a' }, halfSupply('a'));
    const [at0, at11, u16, ten, at6] = text.trim().split('\n').map(Number);
    // 1.65 V is over the 1 V that 0 dB reads: full scale.
    expect(at0).toBe(4095);
    expect(Math.abs(at11! - 2047)).toBeLessThanOrEqual(4);
    expect(Math.abs(u16! - 32767)).toBeLessThanOrEqual(80);
    expect(Math.abs(ten! - 511)).toBeLessThanOrEqual(2);
    // 1.65 V of the 2 V that 6 dB reads.
    expect(Math.abs(at6! - Math.floor((1.65 / 2) * 4096))).toBeLessThanOrEqual(6);
  });

  it('ADC on a Pin with no ADC is a ValueError', () => {
    const { text } = printed(
      esp32Board,
      `from machine import ADC, Pin
try:
    ADC(Pin(23))
except ValueError as e:
    print(e)
`,
    );
    expect(text).toBe('invalid Pin for ADC: 23\n');
  });

  it('GPIO 34–39 are input-only: Pin(34, Pin.OUT) is a ValueError the UI words (acceptance)', () => {
    const caught = printed(
      esp32Board,
      `from machine import Pin
try:
    Pin(34, Pin.OUT)
except ValueError as e:
    print(e)
`,
    );
    expect(caught.text).toBe('GPIO 34 is input-only\n');
    const { messages } = printed(esp32Board, 'from machine import Pin\nPin(36, Pin.OUT)\n');
    expect(messages.find((m) => m.type === 'error')).toMatchObject({
      code: 'pyInputOnly',
      line: 2,
      data: { pin: 36 },
    });
    // Reading them is fine.
    expect(
      printed(esp32Board, 'from machine import Pin\nprint(Pin(39, Pin.IN).value())\n').text,
    ).toBe('0\n');
  });

  it('PWM: duty() is 0–1023 on the ESP32 and drives the duty cycle; freq defaults to 5 kHz', () => {
    const program = `from machine import Pin, PWM
pwm = PWM(Pin(25), freq=1000)
pwm.duty(256)
print(pwm.duty(), pwm.duty_u16(), PWM(Pin(26)).freq())
`;
    const sim = new TransientSimulation(
      partsNetlist([board(esp32Board, program, { D25: 'p' })], [R('load', 'p', '0', 10_000)]),
      { sampleInterval: 2e-5 },
    );
    const samples = sim.advance(0.05).filter((s) => s.time > 0.01);
    expect(serialOf(sim.takeMessages().messages)).toBe('256 16400 5000\n');
    const high = samples.filter((s) => (s.nodeVoltages['p'] ?? 0) > 1.65).length / samples.length;
    expect(high).toBeGreaterThan(0.22);
    expect(high).toBeLessThan(0.28);
  });

  it('Timer: a periodic callback runs every period in simulated time, while the Program sleeps', () => {
    const program = `from machine import Timer
import time
ticks = []
def tick(t):
    ticks.append(time.ticks_ms())
tim = Timer(0)
tim.init(period=100, mode=Timer.PERIODIC, callback=tick)
time.sleep(0.55)
tim.deinit()
time.sleep(0.3)
print(ticks)
`;
    const { text } = printed(esp32Board, program, 1);
    expect(text).toBe('[100, 200, 300, 400, 500]\n');
  });

  it('Timer: callbacks run between statements of a busy loop, and after the last line', () => {
    const program = `from machine import Pin, Timer
led = Pin(2, Pin.OUT)
count = 0
def once(t):
    global count
    count += 1
    print('once', count)
def blink(t):
    led.value(not led.value())
Timer(1, mode=Timer.ONE_SHOT, period=20, callback=once)
Timer(2).init(freq=2, callback=blink)
n = 0
while n < 50000:
    n += 1
print('done', count)
`;
    const sim = simulate([board(esp32Board, program)]);
    sim.advance(0.2);
    // The busy loop takes about 0.1 s of simulated time; the one-shot fired once inside it.
    expect(serialOf(sim.takeMessages().messages)).toBe('once 1\ndone 1\n');
    expect(ledLit(sim)).toBe(false);
    sim.advance(0.55);
    // The Program has ended, but the 2 Hz timer still toggles the LED.
    expect(ledLit(sim)).toBe(true);
    sim.advance(1.05);
    expect(ledLit(sim)).toBe(false);
  });

  it('Timer: an error in a callback stops the Run and names its line', () => {
    const program = `from machine import Timer
import time
def tick(t):
    print(missing)
Timer(0).init(period=10, callback=tick)
time.sleep(1)
`;
    const { messages } = printed(esp32Board, program, 0.1);
    expect(messages.find((m) => m.type === 'error')).toMatchObject({ code: 'pyName', line: 4 });
  });

  it('TouchPad reads about 600 untouched on a touch Pin, and is a ValueError elsewhere', () => {
    const program = `from machine import TouchPad, Pin
print(TouchPad(Pin(4)).read())
try:
    TouchPad(Pin(5))
except ValueError as e:
    print(e)
`;
    expect(printed(esp32Board, program).text).toBe('600\ninvalid pin for touchpad: 5\n');
  });

  it('SPI: with no device on the bus every byte reads 0xFF; SPI ids are 1 and 2 (#221)', () => {
    const program = `from machine import SPI, SoftSPI, Pin
spi = SPI(1, baudrate=1000000, polarity=0, phase=0, sck=Pin(14), mosi=Pin(13), miso=Pin(12))
spi.write(b'\\x9f')
print(spi.read(3))
buf = [0, 0]
spi.readinto(buf, 0x55)
print(buf)
out = [0, 0]
spi.write_readinto(b'ab', out)
print(out)
soft = SoftSPI(baudrate=100000, sck=Pin(18), mosi=Pin(23), miso=Pin(19))
print(soft.read(1))
try:
    SPI(0)
except ValueError as e:
    print(e)
`;
    expect(printed(esp32Board, program).text).toBe(
      "b'\\xff\\xff\\xff'\n[255, 255]\n[255, 255]\nb'\\xff'\nSPI(0) doesn't exist\n",
    );
  });

  it('neopixel: NeoPixel(Pin, n) takes np[i] = (r, g, b), fill and write', () => {
    const program = `from machine import Pin
import neopixel
np = neopixel.NeoPixel(Pin(5), 3)
np[0] = (255, 0, 0)
np[-1] = (0, 0, 9)
print(np[0], np[2], len(np), np.n)
np.fill((1, 2, 3))
np.write()
print(np[1])
try:
    np[1] = (1, 2)
except ValueError as e:
    print(e)
`;
    expect(printed(esp32Board, program).text).toBe(
      '(255, 0, 0) (0, 0, 9) 3 3\n(1, 2, 3)\na colour needs 3 values\n',
    );
  });

  it('dht, ssd1306 and time come with it, and the code checks imports against the board', () => {
    const modules = esp32Board.board!.pythonModules!;
    for (const name of ['machine', 'time', 'dht', 'ssd1306', 'neopixel', 'network', 'urequests'])
      expect(modules).toContain(name);
    expect(compilePython('import network\n', { modules }).ok).toBe(true);
  });
});

/** Joins Wi-Fi, then runs `body`. */
const withWifi = (body: string) => `import network
import time
import urequests
wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect('Bench', 'secret')
while not wlan.isconnected():
    time.sleep(0.1)
${body}`;

describe('network and urequests on the pretend network (#226, #228)', () => {
  it('WLAN connects after the join delay; status and ifconfig follow it', () => {
    const program = `import network
import time
wlan = network.WLAN(network.STA_IF)
print(wlan.active(), wlan.status() == network.STAT_IDLE)
wlan.active(True)
wlan.connect('Bench', 'secret')
print(wlan.isconnected(), wlan.status() == network.STAT_CONNECTING)
time.sleep(${WIFI_JOIN_TIME + 0.1})
print(wlan.isconnected(), wlan.status() == network.STAT_GOT_IP)
print(wlan.ifconfig()[0])
wlan.disconnect()
print(wlan.isconnected())
`;
    expect(printed(esp32Board, program, WIFI_JOIN_TIME + 0.3).text).toBe(
      'False True\nFalse True\nTrue True\n192.168.4.10\nFalse\n',
    );
  });

  it('connect before active(True) is an OSError on the ESP32, as in MicroPython', () => {
    const program = `import network
try:
    network.WLAN(network.STA_IF).connect('Bench', 'x')
except OSError as e:
    print(e)
`;
    expect(printed(esp32Board, program).text).toBe('Wifi Not Started\n');
  });

  it('a POST shows in the Network monitor, and a GET on another board reads it back with json()', () => {
    const poster =
      withWifi(`r = urequests.post('http://sparkbench.local/weather', json=[21.5, 'ok'])
print(r.status_code, r.text)
r.close()
`);
    const getter = withWifi(`time.sleep(1)
r = urequests.get('http://sparkbench.local/weather')
data = r.json()
print(r.status_code, data[0], data[1])
r = urequests.get('http://sparkbench.local/nothing')
print(r.status_code)
`);
    const sim = simulate([
      board(esp32Board, poster, {}, { id: 'A' }),
      board(picoWBoard, getter, {}, { id: 'B' }),
    ]);
    sim.advance(4);
    const messages = sim.takeMessages().messages;
    expect(messages.filter((m) => m.type === 'network')).toEqual([
      expect.objectContaining({
        component: 'A',
        method: 'POST',
        path: '/weather',
        body: '[21.5,"ok"]',
        status: 200,
      }),
      expect.objectContaining({ component: 'B', method: 'GET', path: '/weather', status: 200 }),
      expect.objectContaining({ component: 'B', method: 'GET', path: '/nothing', status: 404 }),
    ]);
    expect(serialOf(messages, 'A')).toBe('200 OK\n');
    expect(serialOf(messages, 'B')).toBe('200 21.5 ok\n404\n');
  });

  it('json() objects read like a dict, and `requests` is the same module', () => {
    const program = withWifi(`import requests
requests.post('http://sparkbench.local/t', data='{"t": 21, "unit": "C"}')
d = urequests.get('http://sparkbench.local/t').json()
print(d['t'], d.get('unit'), d.get('nope', 0), len(d), 't' in d, d)
`);
    expect(printed(esp32Board, program, 3).text).toBe("21 C 0 2 True {'t': 21, 'unit': 'C'}\n");
  });

  it('a request without Wi-Fi is an OSError the UI words', () => {
    const { messages } = printed(
      esp32Board,
      "import urequests\nurequests.get('http://sparkbench.local/t')\n",
    );
    expect(messages.find((m) => m.type === 'error')).toMatchObject({
      code: 'pyNetwork',
      line: 2,
      data: { errno: -202 },
    });
  });

  it('network and urequests are only on boards with Wi-Fi', () => {
    for (const def of [esp32Board, esp32s3Board, picoWBoard, picoBoard]) {
      const modules = def.board!.pythonModules!;
      const ok = compilePython('import network\nimport urequests\n', { modules }).ok;
      expect(ok, def.id).toBe(def.board!.wifi);
    }
  });

  it('the Pico- and Pico W-style boards share every other MicroPython module', () => {
    const pico = picoBoard.board!.pythonModules!;
    const picoW = picoWBoard.board!.pythonModules!;
    // #286: `urequests` is on every board now (a W5500 reaches the pretend network too).
    expect(picoW.filter((m) => !pico.includes(m))).toEqual(['network']);
    for (const m of pico) expect(picoW).toContain(m);
    expect(esp32Board.board!.pythonModules).toEqual(picoW);
  });
});

describe('Pico W-style board (#228)', () => {
  it('Pin("LED") lights the LED on the Wi-Fi chip; Pin(25) does not', () => {
    const lit = (program: string) => {
      const sim = simulate([board(picoWBoard, program)]);
      sim.advance(0.02);
      return ledLit(sim);
    };
    expect(lit('from machine import Pin\nPin("LED", Pin.OUT).on()\n')).toBe(true);
    expect(lit('from machine import Pin\nPin(25, Pin.OUT).on()\n')).toBe(false);
  });

  it('its default MicroPython Program blinks that LED', () => {
    const sim = simulate([board(picoWBoard, undefined)]);
    sim.advance(0.25);
    expect(ledLit(sim)).toBe(true);
    sim.advance(0.75);
    expect(ledLit(sim)).toBe(false);
  });

  it('in C, LED_BUILTIN (64) is that LED, and WiFi.h is there', () => {
    const program = `#include <WiFi.h>
void setup() {
  pinMode(LED_BUILTIN == 64 ? LED_BUILTIN : 0, OUTPUT);
  digitalWrite(LED_BUILTIN, HIGH);
}
void loop() {}
`;
    const sim = simulate([board(picoWBoard, program, {}, { language: 'c' })]);
    sim.advance(0.02);
    expect(sim.takeMessages().messages.filter((m) => m.type === 'error')).toEqual([]);
    expect(ledLit(sim)).toBe(true);
  });

  it('uses the CYW43 status codes: STAT_GOT_IP is 3', () => {
    const program = withWifi('print(wlan.status(), network.STAT_GOT_IP)\n');
    expect(printed(picoWBoard, program, 3).text).toBe('3 3\n');
  });

  it('a request without Wi-Fi is OSError -2, as on the Pico W', () => {
    const { messages } = printed(
      picoWBoard,
      "import urequests\nurequests.post('http://sparkbench.local/t', data='1')\n",
    );
    expect(messages.find((m) => m.type === 'error')).toMatchObject({ data: { errno: -2 } });
  });

  it('5 V on a GPIO raises the over-voltage Fault, as on the Pico', () => {
    const run = new Run(
      partsNetlist(
        [board(picoWBoard, 'import time\n', { GP15: 'p' })],
        [V('v5', 'src', '0', 5), R('r', 'src', 'p', 100)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.faults.find((f) => f.kind === 'overVoltage')).toMatchObject({
      components: ['b'],
      values: { pin: 'GP15', logicVoltage: 3.3 },
    });
  });
});

describe('ESP32-S3-style board (#228)', () => {
  it('has the DevKitC-1 pinout: 44 Pins, GPIO 48 RGB LED, ADC on GPIO 1–20, 3.3 V', () => {
    const profile = esp32s3Board.board!;
    expect(esp32s3Board.pins).toHaveLength(44);
    expect(profile.logicVoltage).toBe(3.3);
    expect(profile.ledBuiltin).toBe(48);
    expect(
      profile.io
        .filter((io) => io.adc !== undefined)
        .map((io) => io.number)
        .sort((a, b) => a - b),
    ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(profile.io.find((io) => io.pin === 'TX')?.number).toBe(43);
    expect(profile.io.find((io) => io.pin === 'RX')?.number).toBe(44);
    expect(profile.io.some((io) => io.inputOnly)).toBe(false);
  });

  it('its default MicroPython Program blinks the RGB LED through neopixel', () => {
    const sim = simulate([board(esp32s3Board, undefined)]);
    sim.advance(0.25);
    expect(ledLit(sim)).toBe(true);
    sim.advance(0.75);
    expect(ledLit(sim)).toBe(false);
  });

  it('in C, the default Blink lights the RGB LED (LED_BUILTIN is 48)', () => {
    const sim = simulate([board(esp32s3Board, undefined, {}, { language: 'c' })]);
    sim.advance(0.5);
    expect(ledLit(sim)).toBe(true);
    sim.advance(1.5);
    expect(ledLit(sim)).toBe(false);
  });

  it('reads an ADC on GPIO 1 and a TouchPad on GPIO 1–14 (about 28 000 untouched)', () => {
    const program = `from machine import ADC, Pin, TouchPad
print(ADC(Pin(1), atten=ADC.ATTN_11DB).read())
print(TouchPad(Pin(7)).read())
`;
    const { text } = printed(esp32s3Board, program, 0.02, { IO1: 'a' }, halfSupply('a'));
    const [adc, touch] = text.trim().split('\n').map(Number);
    expect(Math.abs(adc! - 2047)).toBeLessThanOrEqual(4);
    expect(touch).toBe(28000);
  });

  it('joins the pretend network from MicroPython', () => {
    const program = withWifi(
      "print(urequests.post('http://sparkbench.local/s3', data='hi').status_code)\n",
    );
    expect(printed(esp32s3Board, program, 3).text).toBe('200\n');
  });

  it('5 V on a GPIO raises the over-voltage Fault', () => {
    const run = new Run(
      partsNetlist(
        [board(esp32s3Board, 'import time\n', { IO4: 'p' })],
        [V('v5', 'src', '0', 5), R('r', 'src', 'p', 100)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.faults.find((f) => f.kind === 'overVoltage')).toMatchObject({
      components: ['b'],
      values: { pin: 'IO4', logicVoltage: 3.3 },
    });
  });
});
