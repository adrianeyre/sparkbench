import { describe, expect, it } from 'vitest';
import {
  anemometer,
  electretMic,
  esp32Board,
  fingerprintSensor,
  geigerCounter,
  inmp441Mic,
  max4466Mic,
  max9814Mic,
  microcontroller,
  ov7670Camera,
  phSensor,
  pictureIndex,
  picoBoard,
  rainGauge,
  tdsFromVolts,
  tdsSensor,
  turbidityFromVolts,
  turbiditySensor,
  windVane,
  type ComponentDefinition,
} from '../model';
import type { DigitalMessage } from './digital';
import { inmp441Samples, phVolts, tdsVolts, turbidityVolts } from './more-sensors';
import { REPL_GREETING } from './python';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation, type Sample } from './transient';

/** The #283 sensors against their real definitions on real boards. */

const uno = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const groundsOf = (definition: ComponentDefinition) =>
  Object.fromEntries(
    definition.pins
      .filter((p) => p.nameKey === 'pin.ground' || /^GND/.test(p.id))
      .map((p) => [p.id, '0']),
  );

const esp32 = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: esp32Board,
  pins: { ...groundsOf(esp32Board), '3V3': '3v3', ...pins },
  program,
  programLanguage: 'c',
});

const pico = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: picoBoard,
  pins: { ...groundsOf(picoBoard), '3V3': '3v3', VBUS: '5v', ...pins },
  program,
  programLanguage: 'python',
});

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .flatMap((m) => (m.type === 'serial' && m.component === 'M' ? [m.text] : []))
    .join('')
    .split(REPL_GREETING)[0]!;
const lines = (text: string) => text.trim().split(/\r?\n/).filter(Boolean);
const errors = (messages: readonly DigitalMessage[]) => messages.filter((m) => m.type === 'error');

function simulate(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = []) {
  return new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-4 });
}

const IDLE = 'void setup() {}\nvoid loop() {}\n';
const SUPPLY_5V = V('supply', '5v', '0', 5);

const swing = (samples: readonly Sample[], node: string) => {
  const v = samples.map((s) => s.nodeVoltages[node] ?? 0);
  return { min: Math.min(...v), max: Math.max(...v) };
};

// ---- liquid probes -------------------------------------------------------------------

describe('pH, TDS and turbidity boards (#283)', () => {
  it('works out the boards’ curves', () => {
    expect(phVolts(7)).toBeCloseTo(2.5, 6);
    expect(phVolts(4)).toBeCloseTo(3.04, 6);
    expect(phVolts(10, 3.3)).toBeCloseTo((1.96 * 3.3) / 5, 6);
    expect(tdsFromVolts(tdsVolts(500))).toBeCloseTo(500, 3);
    // Warmer water reads higher.
    expect(tdsVolts(500, 35)).toBeGreaterThan(tdsVolts(500, 25));
    expect(turbidityVolts(0)).toBeCloseTo(4.2, 2);
    expect(turbidityFromVolts(turbidityVolts(1500))).toBeCloseTo(1500, 3);
  });

  it('PO follows the pH, and DO goes high once it passes the limit', () => {
    const sim = simulate(
      [
        uno(IDLE),
        {
          id: 'P',
          definition: phSensor,
          pins: { vcc: '5v', gnd: '0', po: 'po', do: 'do' },
          stimuli: { ph: 4 },
        },
      ],
      [R('doLoad', 'do', '0', 100_000)],
    );
    sim.advance(0.01);
    expect(sim.values().nodeVoltages.po).toBeCloseTo(phVolts(4, 5), 1);
    expect(sim.values().nodeVoltages.do).toBeLessThan(0.5);
    sim.apply({ type: 'stimulus', component: 'P', stimulus: 'ph', value: 9 });
    sim.advance(0.02);
    expect(sim.values().nodeVoltages.po).toBeCloseTo(phVolts(9, 5), 1);
    expect(sim.values().nodeVoltages.do).toBeGreaterThan(4);
  });

  it('an Uno reads the TDS and turbidity boards with analogRead', () => {
    const program = `void setup() { Serial.begin(9600); }
void loop() {
  Serial.print(analogRead(A0));
  Serial.print(" ");
  Serial.println(analogRead(A1));
  delay(100);
}
`;
    const sim = simulate([
      uno(program, { A0: 'tds', A1: 'ntu' }),
      {
        id: 'T',
        definition: tdsSensor,
        pins: { a: 'tds', vcc: '5v', gnd: '0' },
        stimuli: { tds: 400 },
      },
      {
        id: 'U',
        definition: turbiditySensor,
        pins: { out: 'ntu', vcc: '5v', gnd: '0' },
        stimuli: { turbidity: 1000 },
      },
    ]);
    sim.advance(0.25);
    const [tds, ntu] = lines(serial(sim.takeMessages().messages))[1]!.split(' ').map(Number);
    const supply = 5;
    expect(Math.abs(tds! - (tdsVolts(400) / supply) * 1024)).toBeLessThan(15);
    expect(Math.abs(ntu! - (turbidityVolts(1000, supply) / supply) * 1024)).toBeLessThan(15);
  });

  it('5 V on a reversed pH board damages it', () => {
    expect(supplyFaults(phSensor, 'vcc', -5)).toContainEqual(REVERSED);
  });
});

// ---- weather -------------------------------------------------------------------------

describe('anemometer, wind vane and rain gauge (#283)', () => {
  it('the anemometer closes once a second for every 2.4 km/h, counted on an interrupt', () => {
    const program = `volatile unsigned long clicks = 0;
void click() { clicks++; }
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(2), click, FALLING);
}
void loop() {
  delay(1000);
  noInterrupts();
  unsigned long n = clicks;
  clicks = 0;
  interrupts();
  Serial.println(n);
}
`;
    const sim = simulate([
      uno(program, { D2: 'wind' }),
      { id: 'A', definition: anemometer, pins: { a: 'wind', b: '0' }, stimuli: { wind: 24 } },
    ]);
    sim.advance(2.05);
    const counts = lines(serial(sim.takeMessages().messages)).map(Number);
    expect(counts[1]).toBeGreaterThanOrEqual(9);
    expect(counts[1]).toBeLessThanOrEqual(11);
  });

  it('with no wind the switch stays open', () => {
    const sim = simulate(
      [{ id: 'A', definition: anemometer, pins: { a: 'wind', b: '0' }, stimuli: { wind: 0 } }],
      [SUPPLY_5V, R('pull', '5v', 'wind', 10_000)],
    );
    sim.advance(0.5);
    expect(sim.values().nodeVoltages.wind).toBeCloseTo(5, 1);
  });

  it('the wind vane reads one of 16 resistances: east is 1 kΩ, west 120 kΩ', () => {
    const divider = (direction: number) => {
      const sim = simulate(
        [{ id: 'W', definition: windVane, pins: { a: 'vane', b: '0' }, stimuli: { direction } }],
        [SUPPLY_5V, R('pull', '5v', 'vane', 10_000)],
      );
      sim.advance(0.001);
      return sim.values().nodeVoltages.vane!;
    };
    expect(divider(90)).toBeCloseTo((5 * 1_000) / 11_000, 2);
    expect(divider(270)).toBeCloseTo((5 * 120_000) / 130_000, 2);
    expect(divider(0)).toBeCloseTo((5 * 33_000) / 43_000, 2);
  });

  it('the rain gauge tips once per 0.2794 mm of rain', () => {
    const sim = simulate(
      [{ id: 'G', definition: rainGauge, pins: { a: 'rain', b: '0' }, stimuli: { rain: 100 } }],
      [SUPPLY_5V, R('pull', '5v', 'rain', 10_000)],
    );
    // 100 mm/h is a tip every 10.06 s.
    const samples = sim.advance(10.2);
    expect(samples.at(-1)?.digital?.G?.closures).toBe(1);
    expect(Math.min(...samples.map((s) => s.nodeVoltages.rain ?? 5))).toBeLessThan(0.1);
  });
});

// ---- microphones ---------------------------------------------------------------------

describe('analog microphones (#283)', () => {
  const mic = (definition: ComponentDefinition, sound: number, pins: Record<string, string>) => ({
    id: 'K',
    definition,
    pins,
    stimuli: { sound, tone: 440 },
  });

  it('the MAX4466 swings round half the supply, bigger with the sound and its gain', () => {
    const at = (sound: number) => {
      const sim = simulate(
        [mic(max4466Mic, sound, { out: 'out', gnd: '0', vcc: '5v' })],
        [SUPPLY_5V],
      );
      return swing(sim.advance(0.1).slice(100), 'out');
    };
    const quiet = at(40);
    expect(quiet.max - quiet.min).toBeLessThan(0.01);
    expect(quiet.max).toBeCloseTo(2.5, 1);
    const loud = at(94);
    // 6.3 mV/Pa × 1.41 Pa peak × 125: about 1.1 V each way.
    expect(loud.max).toBeGreaterThan(3.3);
    expect(loud.min).toBeLessThan(1.7);
  });

  it('the MAX9814 holds its output to about 1 V either way, and its GAIN Pin picks the gain', () => {
    const at = (sound: number, gain?: string) => {
      const pins: Record<string, string> = { out: 'out', vdd: '5v', gnd: '0' };
      if (gain) pins.gain = gain;
      const sim = simulate([mic(max9814Mic, sound, pins)], [SUPPLY_5V]);
      const s = swing(sim.advance(0.1).slice(100), 'out');
      return (s.max - s.min) / 2;
    };
    expect(at(110)).toBeLessThan(1.05);
    expect(at(110)).toBeGreaterThan(0.8);
    // 60 dB of sound: 60 dB of gain (GAIN open) swings ten times what 40 dB (GAIN to VDD) does.
    expect(at(60) / at(60, '5v')).toBeGreaterThan(7);
  });

  it('a bare electret capsule wobbles a few millivolts on its bias resistor', () => {
    const sim = simulate(
      [mic(electretMic, 94, { plus: 'mic', minus: '0' })],
      [SUPPLY_5V, R('bias', '5v', 'mic', 2_200)],
    );
    const s = swing(sim.advance(0.1).slice(100), 'mic');
    expect((s.max + s.min) / 2).toBeCloseTo((5 * 6_800) / 9_000, 1);
    expect(s.max - s.min).toBeGreaterThan(0.01);
    expect(s.max - s.min).toBeLessThan(0.1);
  });
});

// ---- INMP441 on I2S ------------------------------------------------------------------

const I2S_C = `#include <I2S.h>
void setup() {
  Serial.begin(115200);
  I2S.setAllPins(14, 25, 26, 26, 32);
  if (!I2S.begin(I2S_PHILIPS_MODE, 16000, 32)) {
    Serial.println("I2S failed");
  }
}
void loop() {
  long peakL = 0;
  long peakR = 0;
  for (int i = 0; i < 256; i++) {
    long left = I2S.read();
    long right = I2S.read();
    if (abs(left) > peakL) peakL = abs(left);
    if (abs(right) > peakR) peakR = abs(right);
  }
  Serial.print(peakL > 10000000);
  Serial.print(" ");
  Serial.println(peakR > 10000000);
}
`;

describe('INMP441 I2S microphone (#283)', () => {
  const inmp = (pins: Record<string, string>, sound = 100): Part => ({
    id: 'I',
    definition: inmp441Mic,
    pins: { ws: 'ws', sck: 'sck', sd: 'sd', vdd: '3v3', gnd: '0', ...pins },
    stimuli: { sound, tone: 1000 },
  });

  it('sends a sine sized by its level: −26 dBFS at 94 dB', () => {
    const s = inmp441Samples(94, 1000, 160, 16000, 0);
    const peak = Math.max(...s.map(Math.abs));
    expect(peak).toBeCloseTo(Math.SQRT2 * 10 ** (-26 / 20), 2);
  });

  it('an ESP32 reads it with the I2S library, on the slot L/R picks', () => {
    const run = (lr: string) => {
      const sim = simulate([esp32(I2S_C, { D14: 'sck', D25: 'ws', D32: 'sd' }), inmp({ lr })]);
      sim.advance(0.3);
      return lines(serial(sim.takeMessages().messages));
    };
    expect(run('0').at(-1)).toBe('1 0');
    expect(run('3v3').at(-1)).toBe('0 1');
  });

  it('with BCLK and WS swapped no samples come and a Diagnosis report says why', () => {
    const sim = simulate([esp32(I2S_C, { D14: 'ws', D25: 'sck', D32: 'sd' }), inmp({ lr: '0' })]);
    const samples = sim.advance(0.3);
    expect(lines(serial(sim.takeMessages().messages)).at(-1)).toBe('0 0');
    expect(samples.at(-1)?.digital?.M?.i2sClocksSwapped).toBe(true);
  });

  it('in MicroPython: machine.I2S readinto fills a bytearray', () => {
    const program = `from machine import I2S, Pin
mic = I2S(0, sck=Pin(16), ws=Pin(17), sd=Pin(18), mode=I2S.RX, bits=16, format=I2S.MONO, rate=16000, ibuf=4000)
buf = bytearray(512)
n = mic.readinto(buf)
peak = 0
for i in range(0, n, 2):
    v = buf[i] | (buf[i + 1] << 8)
    if v >= 32768:
        v -= 65536
    if abs(v) > peak:
        peak = abs(v)
print(n, peak > 2000)
`;
    const sim = simulate([
      pico(program, { GP16: 'sck', GP17: 'ws', GP18: 'sd' }),
      inmp({ lr: '0' }),
    ]);
    sim.advance(0.2);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    expect(serial(messages).trim()).toBe('512 True');
  });

  it('5 V damages it', () => {
    expect(supplyFaults(inmp441Mic, 'vdd', 5)).toContainEqual(OVER_VOLTAGE);
  });
});

// ---- fingerprint reader --------------------------------------------------------------

const FINGER_C = `#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>
SoftwareSerial mySerial(2, 3);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);
void setup() {
  Serial.begin(9600);
  finger.begin(57600);
  if (finger.verifyPassword()) {
    Serial.println("found");
  } else {
    Serial.println("missing");
  }
  finger.getTemplateCount();
  Serial.println(finger.templateCount);
}
void loop() {
  if (finger.getImage() != FINGERPRINT_OK) return;
  if (finger.image2Tz() != FINGERPRINT_OK) return;
  if (finger.fingerFastSearch() == FINGERPRINT_OK) {
    Serial.print("id ");
    Serial.println(finger.fingerID);
  } else {
    Serial.println("unknown");
  }
  delay(500);
}
`;

describe('fingerprint reader (#283)', () => {
  const reader = (pins: Record<string, string>, finger = 2): Part => ({
    id: 'F',
    definition: fingerprintSensor,
    pins: { vin: '5v', gnd: '0', ...pins },
    stimuli: { fingerprint: finger },
  });

  it('answers the Adafruit library: two fingers enrolled, finger B is #2, C is unknown', () => {
    const sim = simulate([
      uno(FINGER_C, { D2: 'ftx', D3: 'frx' }),
      reader({ tx: 'ftx', rx: 'frx' }),
    ]);
    sim.advance(1.6);
    sim.apply({ type: 'stimulus', component: 'F', stimulus: 'fingerprint', value: 3 });
    sim.advance(3);
    const out = lines(serial(sim.takeMessages().messages));
    expect(out.slice(0, 2)).toEqual(['found', '2']);
    expect(out).toContain('id 2');
    expect(out).toContain('unknown');
  });

  it('enrolls a new finger with two images, createModel and storeModel', () => {
    const program = `#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>
SoftwareSerial mySerial(2, 3);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);
void setup() {
  Serial.begin(9600);
  finger.begin(57600);
  finger.getImage();
  finger.image2Tz(1);
  finger.getImage();
  finger.image2Tz(2);
  Serial.println(finger.createModel());
  Serial.println(finger.storeModel(3));
  finger.getImage();
  finger.image2Tz();
  finger.fingerSearch();
  Serial.println(finger.fingerID);
}
void loop() {}
`;
    const sim = simulate([
      uno(program, { D2: 'ftx', D3: 'frx' }),
      reader({ tx: 'ftx', rx: 'frx' }, 3),
    ]);
    sim.advance(3);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['0', '0', '3']);
  });

  it('with TX and RX the wrong way round it never answers, and the board reports it', () => {
    const sim = simulate([
      uno(FINGER_C, { D2: 'frx', D3: 'ftx' }),
      reader({ tx: 'ftx', rx: 'frx' }),
    ]);
    const samples = sim.advance(2.5);
    expect(lines(serial(sim.takeMessages().messages))[0]).toBe('missing');
    expect(samples.at(-1)?.digital?.M?.fingerprintNoReply).toBe(true);
  });

  it('in MicroPython: adafruit_fingerprint on a UART finds finger A', () => {
    const program = `from machine import UART, Pin
import adafruit_fingerprint
uart = UART(0, baudrate=57600, tx=Pin(0), rx=Pin(1))
finger = adafruit_fingerprint.Adafruit_Fingerprint(uart)
finger.count_templates()
print(finger.template_count)
if finger.get_image() == adafruit_fingerprint.OK:
    finger.image_2_tz(1)
    if finger.finger_search() == adafruit_fingerprint.OK:
        print("id", finger.finger_id)
`;
    const sim = simulate([
      pico(program, { GP0: 'frx', GP1: 'ftx' }),
      reader({ tx: 'ftx', rx: 'frx' }, 1),
    ]);
    sim.advance(1.5);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    expect(lines(serial(messages))).toEqual(['2', 'id 1']);
  });
});

// ---- Geiger counter ------------------------------------------------------------------

describe('Geiger counter (#283)', () => {
  it('counts at random at about 151.5 a minute for each µSv/h', () => {
    const sim = simulate(
      [
        {
          id: 'G',
          definition: geigerCounter,
          pins: { gnd: '0', v5: '5v', vin: 'pulse' },
          stimuli: { radiation: 10 },
        },
      ],
      [SUPPLY_5V],
    );
    const samples = sim.advance(4);
    const counts = Number(samples.at(-1)?.digital?.G?.counts ?? 0);
    // 25 a second: about 100 in 4 s.
    expect(counts).toBeGreaterThan(70);
    expect(counts).toBeLessThan(135);
  });
});

// ---- OV7670 --------------------------------------------------------------------------

const CAMERA_PINS = {
  D34: 'vsync',
  D35: 'href',
  VN: 'pclk',
  D4: 'xclk',
  D13: 'd0',
  D12: 'd1',
  D14: 'd2',
  D27: 'd3',
  D26: 'd4',
  D25: 'd5',
  D33: 'd6',
  D32: 'd7',
  D21: 'sda',
  D22: 'scl',
};

const CAMERA_C = `#include <Arduino_OV767X.h>
// A Program's array holds at most 16384 values: the top 100 rows of the 160 × 120 frame.
byte pixels[160 * 100];
int dataPins[8] = {13, 12, 14, 27, 26, 25, 33, 32};
void setup() {
  Serial.begin(115200);
  Camera.setPins(34, 35, 39, 4, dataPins);
  if (!Camera.begin(QQVGA, GRAYSCALE, 1)) {
    Serial.println("no camera");
    while (1);
  }
  Camera.readFrame(pixels);
  long total = 0;
  for (int i = 0; i < 160 * 100; i++) {
    total += pixels[i];
  }
  Serial.println(total / (160 * 100));
}
void loop() {}
`;

describe('OV7670 camera (#283)', () => {
  const camera = (picture: number, pullups = true): [Part, ReturnType<typeof R>[]] => [
    {
      id: 'C',
      definition: ov7670Camera,
      pins: {
        v33: '3v3',
        gnd: '0',
        sioc: 'scl',
        siod: 'sda',
        ...Object.fromEntries(
          ['vsync', 'href', 'pclk', 'xclk', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'].map(
            (p) => [p, p],
          ),
        ),
      },
      stimuli: { picture },
    },
    pullups ? [R('pullSda', '3v3', 'sda', 4_700), R('pullScl', '3v3', 'scl', 4_700)] : [],
  ];

  it('an ESP32 reads a frame: the dark night is darker than the plain wall', () => {
    const average = (picture: number) => {
      const [cam, pullups] = camera(picture);
      const sim = simulate([esp32(CAMERA_C, CAMERA_PINS), cam], pullups);
      sim.advance(1.5);
      return Number(lines(serial(sim.takeMessages().messages))[0]);
    };
    const wall = average(pictureIndex('wall'));
    const night = average(pictureIndex('night'));
    expect(wall).toBeGreaterThan(150);
    expect(night).toBeLessThan(30);
  });

  it('with no pull-ups on SIOC and SIOD it is not found, and the board reports it', () => {
    const [cam] = camera(pictureIndex('face'), false);
    const sim = simulate([esp32(CAMERA_C, CAMERA_PINS), cam]);
    const samples = sim.advance(0.5);
    expect(lines(serial(sim.takeMessages().messages))[0]).toBe('no camera');
    expect(samples.at(-1)?.digital?.M?.ov7670NotFound).toBe(true);
  });

  it('with a data Pin on the wrong board Pin begin() fails with ov7670Pins', () => {
    const [cam, pullups] = camera(pictureIndex('face'));
    const sim = simulate([esp32(CAMERA_C, { ...CAMERA_PINS, D13: 'd1', D12: 'd0' }), cam], pullups);
    const samples = sim.advance(0.5);
    expect(lines(serial(sim.takeMessages().messages))[0]).toBe('no camera');
    expect(samples.at(-1)?.digital?.M?.ov7670Pins).toBe(true);
  });

  it('in MicroPython: ov7670.OV7670 captures an 80 × 60 frame', () => {
    const program = `from machine import I2C, Pin
import ov7670
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
cam = ov7670.OV7670(i2c, data_pins=[Pin(6), Pin(7), Pin(8), Pin(9), Pin(10), Pin(11), Pin(12), Pin(13)], clock=Pin(14), vsync=Pin(15), href=Pin(16), mclk=Pin(17))
cam.size = ov7670.OV7670_SIZE_DIV8
buf = bytearray(cam.width * cam.height * 2)
cam.capture(buf)
print(cam.width, cam.height, len(buf))
`;
    const [cam, pullups] = camera(pictureIndex('redBall'));
    const sim = simulate(
      [
        pico(program, {
          GP4: 'sda',
          GP5: 'scl',
          GP6: 'd0',
          GP7: 'd1',
          GP8: 'd2',
          GP9: 'd3',
          GP10: 'd4',
          GP11: 'd5',
          GP12: 'd6',
          GP13: 'd7',
          GP14: 'pclk',
          GP15: 'vsync',
          GP16: 'href',
          GP17: 'xclk',
        }),
        cam,
      ],
      pullups,
    );
    sim.advance(0.5);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    expect(serial(messages).trim()).toBe('80 60 9600');
  });

  it('5 V damages it', () => {
    expect(supplyFaults(ov7670Camera, 'v33', 5, 'gnd')).toContainEqual(OVER_VOLTAGE);
  });
});
