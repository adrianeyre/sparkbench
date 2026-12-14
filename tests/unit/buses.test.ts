import { describe, expect, it } from 'vitest';
import {
  dht11,
  dht22,
  esp32Board,
  microcontroller,
  nodemcuBoard,
  oledScreen,
  type ComponentDefinition,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import { WIFI_JOIN_TIME } from '../../src/sim/bus';
import { frameFromBase64 } from '../../src/sim/devices';
import type { DigitalMessage } from '../../src/sim/digital';
import { FrameBuffer } from '../../src/sim/gfx';
import { Run } from '../../src/sim/run';
import { R, V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';
import type { WorkerToPage } from '../../src/sim/worker/protocol';
import { SimulationRunner } from '../../src/sim/worker/runner';

/**
 * Buses between boards and devices (ADR-0063) and the pretend network
 * (ADR-0064): the acceptance criteria of #168, #171, #172, #173, #174 and #179,
 * each against real Component definitions.
 */

const uno = (id: string, program: string, pins: Readonly<Record<string, string>>): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': `${id}:5v`, ...pins },
  program,
});

const esp32 = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: esp32Board,
  pins: { GND: '0', GND_2: '0', '3V3': `${id}:3v3`, ...pins },
  program,
});

const serialOf = (messages: readonly DigitalMessage[], component: string) =>
  messages
    .flatMap((m) => (m.type === 'serial' && m.component === component ? [m.text] : []))
    .join('');

function run(
  parts: readonly Part[],
  seconds: number,
  extra: Parameters<typeof partsNetlist>[1] = [],
) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, messages: sim.takeMessages().messages };
}

/** What `busDiagnoses` needs, from test Parts: each Component and its Pins' Nets. */
function diagnoseParts(parts: readonly Part[], sample: Sample | null = null) {
  const known = parts.map((p) => ({
    component: {
      id: p.id,
      definitionId: p.definition.id,
      settings: p.settings ?? {},
    } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) => {
    const part = parts.find((p) => p.id === componentId)!;
    return part.pins[pinId] ?? `${componentId}:${pinId}`;
  };
  return busDiagnoses(known, netOf, sample);
}

// ---- #171 UART ------------------------------------------------------------------

const SENDER = `void setup() {
  Serial.begin(9600);
  delay(10);
  Serial.print("1");
}
void loop() {}
`;
const RECEIVER = `void setup() {
  Serial.begin(9600);
}
void loop() {
  if (Serial.available() > 0) {
    char c = Serial.read();
    Serial.print("got:");
    Serial.println(c);
  }
}
`;

describe('UART between boards (#171)', () => {
  it("A's Serial.print(\"1\") makes B's available() true and read() return '1'", () => {
    const { messages } = run(
      [uno('A', SENDER, { D1: 'atx', D0: 'arx' }), uno('B', RECEIVER, { D0: 'atx', D1: 'btx' })],
      0.1,
    );
    expect(serialOf(messages, 'B')).toBe('got:1\r\n');
  });

  it('TX wired to TX: nothing arrives, and the Diagnosis names it', () => {
    const parts = [
      uno('A', SENDER, { D1: 'tx', D0: 'arx' }),
      uno('B', RECEIVER, { D1: 'tx', D0: 'brx' }),
    ];
    const { messages } = run(parts, 0.1);
    expect(serialOf(messages, 'B')).toBe('');
    const found = diagnoseParts(parts).filter((d) => d.rule === 'uartTxToTx');
    expect(found).toHaveLength(1);
    expect(found[0]!.components).toEqual(['A', 'B']);
    expect(found[0]!.pins).toContainEqual({ type: 'pin', componentId: 'B', pinId: 'D1' });
  });

  it('No common ground: nothing arrives, and the Diagnosis says so', () => {
    const parts = [
      uno('A', SENDER, { D1: 'atx', D0: 'arx' }),
      {
        ...uno('B', RECEIVER, { D0: 'atx', D1: 'btx' }),
        pins: { GND: 'g2', GND2: 'g2', '5V': 'B:5v', D0: 'atx', D1: 'btx' },
      },
    ];
    // The second board's ground floats; tie it to 0 V through a large resistor so the solver has a reference.
    const { messages } = run(parts, 0.1, [R('float', 'g2', '0', 1e9)]);
    expect(serialOf(messages, 'B')).toBe('');
    expect(diagnoseParts(parts).map((d) => d.rule)).toContain('uartNoCommonGround');
  });

  it('mismatched baud rates: the Diagnosis names both rates after a Run', () => {
    const parts = [
      uno('A', SENDER, { D1: 'atx', D0: 'arx' }),
      uno('B', RECEIVER.replace('9600', '115200'), { D0: 'atx', D1: 'btx' }),
    ];
    const { sim, messages } = run(parts, 0.1);
    expect(serialOf(messages, 'B')).toBe('');
    const sample = { digital: sim.digitalState() } as unknown as Sample;
    const found = diagnoseParts(parts, sample).find((d) => d.rule === 'uartBaudMismatch');
    expect(found?.data).toEqual({ first: '9600', second: '115200' });
  });

  it("a 5 V board's TX into a 3.3 V board's RX is a Diagnosis", () => {
    const parts = [uno('A', SENDER, { D1: 'atx' }), esp32('E', RECEIVER, { RX0: 'atx' })];
    expect(diagnoseParts(parts).map((d) => d.rule)).toContain('uartVoltage');
  });

  it('text typed into the Serial Monitor reaches the board, which echoes it', () => {
    const echo = `void setup() { Serial.begin(9600); }
void loop() {
  if (Serial.available() > 0) {
    String line = Serial.readStringUntil('\\n');
    Serial.print("echo:");
    Serial.println(line);
  }
}
`;
    const sim = new TransientSimulation(partsNetlist([uno('A', echo, {})]), {
      sampleInterval: 1e-3,
    });
    sim.advance(0.05);
    sim.apply({ type: 'serialInput', component: 'A', text: 'hello\n' });
    sim.advance(0.2);
    expect(serialOf(sim.takeMessages().messages, 'A')).toBe('echo:hello\r\n');
  });
});

// ---- #172 I2C -------------------------------------------------------------------

/** A test-only I2C device: 256 registers at `address`, with no pull-ups of its own. */
const testDevice = (address: number): ComponentDefinition => ({
  id: `test-i2c-${address}`,
  nameKey: 'component.oled.name',
  descriptionKey: 'component.oled.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'oledScreen' },
  pins: [
    { id: 'gnd', name: 'GND', nameKey: 'pin.ground', offset: { x: 0, z: 0 } },
    { id: 'vcc', name: 'VCC', nameKey: 'pin.supply', offset: { x: 1, z: 0 } },
    { id: 'scl', name: 'SCL', nameKey: 'pin.i2c.scl', offset: { x: 2, z: 0 } },
    { id: 'sda', name: 'SDA', nameKey: 'pin.i2c.sda', offset: { x: 3, z: 0 } },
  ],
  settings: {},
  electrical: [
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 10_000 },
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address, device: 0 },
    },
  ],
  referencePin: 'gnd',
});

const device = (id: string, address: number): Part => ({
  id,
  definition: testDevice(address),
  pins: { gnd: '0', vcc: 'M:5v', sda: 'sda', scl: 'scl' },
});
const pullups = [R('psda', 'M:5v', 'sda', 4700), R('pscl', 'M:5v', 'scl', 4700)];

const PROBE = `#include <Wire.h>
void setup() {
  Serial.begin(9600);
  Wire.begin();
  Wire.beginTransmission(0x3C);
  Wire.write(0);
  Serial.println(Wire.endTransmission());
  Wire.beginTransmission(0x3D);
  Serial.println(Wire.endTransmission());
}
void loop() {}
`;

describe('I2C (#172)', () => {
  it('a test device at 0x3C answers endTransmission() with 0, and another address with 2', () => {
    const { messages } = run(
      [uno('M', PROBE, { A4: 'sda', A5: 'scl' }), device('T', 0x3c)],
      0.05,
      pullups,
    );
    expect(serialOf(messages, 'M')).toBe('0\r\n2\r\n');
  });

  it('with no pull-ups, transactions fail and a Diagnosis names the missing pull-ups', () => {
    const parts = [uno('M', PROBE, { A4: 'sda', A5: 'scl' }), device('T', 0x3c)];
    const { sim, messages } = run(parts, 0.05);
    const codes = serialOf(messages, 'M').trim().split(/\r\n/);
    expect(codes[0]).not.toBe('0');
    const sample = { digital: sim.digitalState() } as unknown as Sample;
    expect(diagnoseParts(parts, sample).map((d) => d.rule)).toContain('i2cNoPullups');
  });

  it('an I2C scanner program prints every device address', () => {
    const scanner = `#include <Wire.h>
void setup() {
  Serial.begin(9600);
  Wire.begin();
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {
      Serial.print("0x");
      Serial.println(address, HEX);
    }
  }
  Serial.println("done");
}
void loop() {}
`;
    const { messages } = run(
      [
        uno('M', scanner, { A4: 'sda', A5: 'scl' }),
        device('T1', 0x3c),
        device('T2', 0x48),
        device('T3', 0x10),
      ],
      0.2,
      pullups,
    );
    expect(serialOf(messages, 'M')).toBe('0x10\r\n0x3C\r\n0x48\r\ndone\r\n');
  });

  it('a wrong address, swapped lines and two devices at one address are Diagnoses', () => {
    const wrong = PROBE.replace('0x3C', '0x27');
    const parts = [uno('M', wrong, { A4: 'sda', A5: 'scl' }), device('T', 0x3c)];
    const { sim } = run(parts, 0.05, pullups);
    const sample = { digital: sim.digitalState() } as unknown as Sample;
    const found = diagnoseParts(parts, sample).find((d) => d.rule === 'i2cWrongAddress');
    expect(found?.data).toEqual({ address: '0x27', found: '0x3C' });

    const swapped = [
      uno('M', PROBE, { A4: 'sda', A5: 'scl' }),
      { ...device('T', 0x3c), pins: { gnd: '0', vcc: 'M:5v', sda: 'scl', scl: 'sda' } },
    ];
    expect(diagnoseParts(swapped).map((d) => d.rule)).toContain('i2cSwapped');

    const twice = [
      uno('M', PROBE, { A4: 'sda', A5: 'scl' }),
      device('T1', 0x3c),
      device('T2', 0x3c),
    ];
    const duplicate = diagnoseParts(twice).find((d) => d.rule === 'i2cDuplicateAddress');
    expect(duplicate?.components).toEqual(['T1', 'T2']);
  });
});

// ---- #173 OLED ------------------------------------------------------------------

const oledProgram = (body: string) => `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &Wire, -1);
void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  ${body}
}
void loop() {}
`;

function lastScreen(messages: readonly DigitalMessage[]) {
  const screens = messages.filter((m) => m.type === 'screen' && m.component === 'S');
  const last = screens.at(-1);
  return last?.type === 'screen' ? last : undefined;
}

const withOled = (program: string) =>
  run(
    [
      uno('M', program, { A4: 'sda', A5: 'scl' }),
      { id: 'S', definition: oledScreen, pins: { gnd: '0', vcc: 'M:5v', sda: 'sda', scl: 'scl' } },
    ],
    0.1,
  );

describe('the OLED screen (#173)', () => {
  it('printing "Hi" then display() sets the expected pixels', () => {
    const { messages } = withOled(oledProgram('display.print("Hi");\n  display.display();'));
    const screen = lastScreen(messages);
    expect(screen?.on).toBe(true);
    expect(screen?.text).toBe('Hi');
    const expected = new FrameBuffer(128, 64);
    expected.print('Hi');
    const frame = frameFromBase64(screen!.frame);
    expect([...frame]).toEqual([...expected.bytes]);
    // The font's "H": two full columns joined by a bar across the middle.
    expect([...frame.slice(0, 5)]).toEqual([0x7f, 0x08, 0x08, 0x08, 0x7f]);
  });

  it('without display() the screen is unchanged', () => {
    const { messages } = withOled(oledProgram('display.print("Hi");'));
    const screen = lastScreen(messages);
    expect(frameFromBase64(screen!.frame).every((b) => b === 0)).toBe(true);
  });

  it('answers 0x3D when its address Setting says so', () => {
    const program = PROBE;
    const { messages } = run(
      [
        uno('M', program, { A4: 'sda', A5: 'scl' }),
        {
          id: 'S',
          definition: oledScreen,
          settings: { address: '0x3D' },
          pins: { gnd: '0', vcc: 'M:5v', sda: 'sda', scl: 'scl' },
        },
      ],
      0.05,
    );
    // The module's own pull-ups make the bus work without any added.
    expect(serialOf(messages, 'M')).toBe('2\r\n0\r\n');
  });
});

// ---- #174 DHT -------------------------------------------------------------------

const dhtProgram = (model: string, body = '') => `#include <DHT.h>
DHT dht(2, ${model});
void setup() {
  Serial.begin(9600);
  dht.begin();
  delay(100);
  Serial.println(dht.readTemperature());
  Serial.println(dht.readHumidity());
  ${body}
}
void loop() {}
`;

const withDht = (definition: ComponentDefinition, program: string, data = 'data') =>
  new TransientSimulation(
    partsNetlist([
      uno('M', program, { D2: 'data' }),
      {
        id: 'H',
        definition,
        pins: { gnd: '0', vcc: 'M:5v', data },
        stimuli: { temperature: 21.5, humidity: 40 },
      },
    ]),
    { sampleInterval: 1e-3 },
  );

const numbers = (text: string) => text.trim().split(/\r\n/).map(Number);

describe('DHT11 and DHT22 (#174)', () => {
  it('at 21.5 °C and 40 %: the DHT22 reads 21.5 and 40.0, the DHT11 reads 21 and 40', () => {
    const d22 = withDht(dht22, dhtProgram('DHT22'));
    d22.advance(0.3);
    expect(numbers(serialOf(d22.takeMessages().messages, 'M'))).toEqual([21.5, 40]);
    const d11 = withDht(dht11, dhtProgram('DHT11'));
    d11.advance(0.3);
    expect(numbers(serialOf(d11.takeMessages().messages, 'M'))).toEqual([21, 40]);
  });

  it('reading a DHT22 twice within 2 s gives the previous value', () => {
    const sim = withDht(
      dht22,
      dhtProgram(
        'DHT22',
        `delay(1500);
  Serial.println(dht.readTemperature());
  delay(1000);
  Serial.println(dht.readTemperature());`,
      ),
    );
    sim.advance(0.5);
    sim.apply({ type: 'stimulus', component: 'H', stimulus: 'temperature', value: 30 });
    sim.advance(3);
    // 21.5 and 40 at first; 1.5 s later still 21.5; 2.5 s after the first read, 30.
    expect(numbers(serialOf(sim.takeMessages().messages, 'M'))).toEqual([21.5, 40, 21.5, 30]);
  });

  it('with DATA unconnected the read is NAN', () => {
    const sim = withDht(
      dht22,
      `#include <DHT.h>
DHT dht(2, DHT22);
void setup() {
  Serial.begin(9600);
  dht.begin();
  float t = dht.readTemperature();
  Serial.println(isnan(t));
  Serial.println(t);
}
void loop() {}
`,
      'elsewhere',
    );
    sim.advance(0.3);
    expect(serialOf(sim.takeMessages().messages, 'M')).toBe('1\r\nnan\r\n');
  });
});

// ---- #168 the Wi-Fi boards ----------------------------------------------------------

describe('the ESP32-style and NodeMCU-style boards (#168)', () => {
  const half = (id: string, top: string, pin: string, board: Part) => ({
    parts: [board],
    extra: [R(`${id}a`, top, pin, 10_000), R(`${id}b`, pin, '0', 10_000)],
  });

  it('analogRead at half supply gives 2047 ± 4 on the ESP32 and 511 ± 2 on the NodeMCU', () => {
    const read = `void setup() { Serial.begin(9600); Serial.println(analogRead(A0)); }
void loop() {}
`;
    const e = half('e', 'E:3v3', 'mid', esp32('E', read, { VP: 'mid' }));
    const { messages: em } = run(e.parts, 0.02, e.extra);
    expect(Math.abs(Number(serialOf(em, 'E').trim()) - 2047)).toBeLessThanOrEqual(4);

    const nodemcu: Part = {
      id: 'N',
      definition: nodemcuBoard,
      pins: { GND: '0', GND_2: '0', GND_3: '0', GND_4: '0', '3V3': 'N:3v3', A0: 'mid' },
      program: read,
    };
    const n = half('n', 'N:3v3', 'mid', nodemcu);
    const { messages: nm } = run(n.parts, 0.02, n.extra);
    expect(Math.abs(Number(serialOf(nm, 'N').trim()) - 511)).toBeLessThanOrEqual(2);
  });

  it('pinMode(34, OUTPUT) is an error: GPIO 34 is input-only', () => {
    const { messages } = run(
      [esp32('E', 'void setup() { pinMode(34, OUTPUT); }\nvoid loop() {}\n')],
      0.01,
    );
    const error = messages.find((m) => m.type === 'error');
    expect(error).toMatchObject({ code: 'host', data: { reason: 'inputOnly', pin: 34 } });
  });

  it('5 V on an ESP32 Pin raises the over-voltage Fault', () => {
    const board = esp32('E', 'void setup() { pinMode(4, INPUT); }\nvoid loop() {}\n', {
      D4: 'p',
    });
    const r = new Run(partsNetlist([board], [V('v5', 's', '0', 5), R('r', 's', 'p', 100)]), {
      sampleInterval: 1e-3,
    });
    const { faults } = r.advance(0.01);
    expect(faults?.find((f) => f.kind === 'overVoltage')?.components).toContain('E');
  });

  it('the NodeMCU blinks its active-low LED on GPIO 2 (D4)', () => {
    const { messages } = run(
      [
        {
          id: 'N',
          definition: nodemcuBoard,
          pins: { GND: '0', '3V3': 'N:3v3' },
          program: `void setup() {
  Serial.begin(9600);
  Serial.println(D4 == LED_BUILTIN);
  Serial.println(D1);
}
void loop() {}
`,
        },
      ],
      0.01,
    );
    expect(serialOf(messages, 'N')).toBe('1\r\n5\r\n');
  });
});

// ---- #179 Wi-Fi -----------------------------------------------------------------------

const URL = '"http://sparkbench.local/weather"';

describe('Wi-Fi and the pretend server (#179)', () => {
  it('WiFi.status() is WL_CONNECTED after begin plus the join delay', () => {
    const program = `#include <WiFi.h>
void setup() {
  Serial.begin(115200);
  WiFi.begin("Bench", "secret");
  Serial.println(WiFi.status() == WL_CONNECTED);
  delay(${WIFI_JOIN_TIME * 1000 + 100});
  Serial.println(WiFi.status() == WL_CONNECTED);
  Serial.println(WiFi.localIP());
}
void loop() {}
`;
    const { messages } = run([esp32('E', program)], WIFI_JOIN_TIME + 0.3);
    expect(serialOf(messages, 'E')).toBe('0\r\n1\r\n192.168.4.10\r\n');
  });

  const poster = `#include <WiFi.h>
#include <HTTPClient.h>
HTTPClient http;
void setup() {
  Serial.begin(115200);
  WiFi.begin("Bench", "secret");
  while (WiFi.status() != WL_CONNECTED) delay(100);
  http.begin(${URL});
  Serial.println(http.POST("t=21"));
  http.end();
}
void loop() {}
`;
  const getter = `#include <WiFi.h>
#include <HTTPClient.h>
HTTPClient http;
void setup() {
  Serial.begin(115200);
  WiFi.begin("Bench", "secret");
  while (WiFi.status() != WL_CONNECTED) delay(100);
  delay(1000);
  http.begin(${URL});
  int code = http.GET();
  Serial.println(code);
  Serial.println(http.getString());
  http.end();
}
void loop() {}
`;

  it("a POST of t=21 to /weather shows in the monitor, and a second board's GET returns it", () => {
    const { messages } = run([esp32('A', poster), esp32('B', getter)], 4);
    const requests = messages.filter((m) => m.type === 'network');
    expect(requests).toEqual([
      expect.objectContaining({
        component: 'A',
        method: 'POST',
        path: '/weather',
        body: 't=21',
        status: 200,
      }),
      expect.objectContaining({ component: 'B', method: 'GET', path: '/weather', status: 200 }),
    ]);
    expect(serialOf(messages, 'A')).toBe('200\r\n');
    expect(serialOf(messages, 'B')).toBe('200\r\nt=21\r\n');
  });

  it('Reset clears the server: after Reset a GET finds nothing at /weather again', () => {
    // One board: GET, POST t=21, GET. Without a reset the server would still hold t=21.
    const program = `#include <WiFi.h>
#include <HTTPClient.h>
HTTPClient http;
void setup() {
  Serial.begin(115200);
  WiFi.begin("Bench", "secret");
  while (WiFi.status() != WL_CONNECTED) delay(100);
  http.begin(${URL});
  Serial.println(http.GET());
  http.POST("t=21");
  Serial.println(http.GET());
  Serial.println(http.getString());
}
void loop() {}
`;
    let clock = 0;
    const queue: (() => void)[] = [];
    const posted: WorkerToPage[] = [];
    const runner = new SimulationRunner({
      post: (m) => posted.push(structuredClone(m)),
      now: () => clock,
      schedule: (callback) => queue.push(callback),
      wait: (ms) => {
        clock += ms;
      },
    });
    const pump = (ms: number) => {
      const end = clock + ms;
      while (clock < end) {
        clock += 4;
        for (const callback of queue.splice(0)) callback();
      }
    };
    const printed = () =>
      posted
        .splice(0)
        .flatMap((m) => (m.type === 'snapshot' ? (m.messages ?? []) : []))
        .map((m) => (m.type === 'serial' ? m.text : ''))
        .join('');
    runner.handle({ type: 'load', netlist: partsNetlist([esp32('A', program)]) });
    runner.handle({ type: 'start' });
    pump(3500);
    expect(printed()).toBe('404\r\n200\r\nt=21\r\n');
    runner.handle({ type: 'reset' });
    pump(3500);
    expect(printed()).toBe('404\r\n200\r\nt=21\r\n');
  });

  it('the NodeMCU uses ESP8266WiFi.h and ESP8266HTTPClient.h; the Nano-style board has no Wi-Fi', () => {
    const program = poster
      .replace('<WiFi.h>', '<ESP8266WiFi.h>')
      .replace('<HTTPClient.h>', '<ESP8266HTTPClient.h>');
    const { messages } = run(
      [{ id: 'N', definition: nodemcuBoard, pins: { GND: '0', '3V3': 'N:3v3' }, program }],
      3,
    );
    expect(serialOf(messages, 'N')).toBe('200\r\n');
    const { messages: nano } = run([uno('U', poster, {})], 0.01);
    expect(nano.find((m) => m.type === 'error')).toMatchObject({ code: 'compile' });
  });
});
