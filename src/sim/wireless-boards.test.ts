import { describe, expect, it } from 'vitest';
import {
  d1MiniBoard,
  esp01Board,
  esp32c3Board,
  esp32camBoard,
  microbitBoard,
  pico2Board,
  picoBoard,
  piZeroBoard,
  pictureIndex,
  type ComponentDefinition,
} from '../model';
import type { StimulusValue } from '../model/definitions/types';
import type { DigitalMessage } from './digital';
import { REPL_GREETING } from './python';
import { Run } from './run';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The seven boards of #279: the ESP-01, D1 mini, ESP32-C3, Pico 2,
 * micro:bit, ESP32-CAM and Pi Zero-style boards, each running its Programs
 * and doing the thing only it does.
 */

function grounds(definition: ComponentDefinition): Record<string, string> {
  return Object.fromEntries(
    definition.pins.filter((p) => /^GND/.test(p.id)).map((p) => [p.id, '0']),
  );
}

function part(
  definition: ComponentDefinition,
  program?: string,
  pins: Readonly<Record<string, string>> = {},
  language?: 'c' | 'python',
): Part {
  return {
    id: 'b',
    definition,
    pins: { ...grounds(definition), ...pins },
    program,
    ...(language && { programLanguage: language }),
  };
}

function simulate(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = []) {
  return new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
}

const serialOf = (messages: readonly DigitalMessage[]) =>
  messages
    .flatMap((m) => (m.type === 'serial' && m.component === 'b' ? [m.text] : []))
    .join('')
    .split(REPL_GREETING)[0]!;

const current = (sim: TransientSimulation | Run, element: string) =>
  Math.abs(sim.values().elements[`b/${element}`]?.current ?? 0);

const stimulus = (sim: TransientSimulation, name: string, value: StimulusValue) =>
  sim.apply({ type: 'stimulus', component: 'b', stimulus: name, value });

const sketch = (setup: string, loop = '') =>
  `void setup() {\n${setup}\n}\nvoid loop() {\n${loop}\n}\n`;

describe('every #279 board runs its default Program', () => {
  const cases: readonly [ComponentDefinition, Record<string, string>][] = [
    [esp01Board, { CH_PD: 'vcc', VCC: 'vcc' }],
    [d1MiniBoard, {}],
    [esp32c3Board, {}],
    [pico2Board, {}],
  ];
  for (const [definition, pins] of cases) {
    it(`${definition.id}: the default Blink turns its LED on and off`, () => {
      const sim = simulate([part(definition, undefined, pins)]);
      const seen = new Set<boolean>();
      for (let t = 0.1; t < 3; t += 0.1) {
        sim.advance(t);
        seen.add(current(sim, 'ledL') > 1e-3);
      }
      expect(seen).toEqual(new Set([true, false]));
    });
  }

  it('pi-zero-board: the default Program blinks GPIO 17 after the boot', () => {
    const sim = simulate(
      [part(piZeroBoard, undefined, { GPIO17: 'g17' })],
      [R('r', 'g17', '0', 10_000)],
    );
    const seen = new Set<boolean>();
    for (let t = 2.2; t < 5; t += 0.1) {
      sim.advance(t);
      seen.add((sim.values().nodeVoltages['g17'] ?? 0) > 3);
    }
    expect(seen).toEqual(new Set([true, false]));
  });

  it('microbit-board: the default Program shows a heart on the LED matrix', () => {
    const sim = simulate([part(microbitBoard)]);
    sim.advance(0.2);
    // The big heart: the middle row is all on, the top-middle LED is off.
    const lit = (i: number) => current(sim, `led${i}`) > 1e-3;
    expect([10, 11, 12, 13, 14].every(lit)).toBe(true);
    expect(lit(2)).toBe(false);
  });
});

describe('wrong or reversed power is a Fault on the board (#279)', () => {
  for (const [definition, rail, volts] of [
    [esp01Board, 'VCC', -3.3],
    [esp01Board, 'VCC', 5],
    [d1MiniBoard, '3V3', -3.3],
    [d1MiniBoard, '5V', 9],
    [esp32c3Board, '3V3', -3.3],
    [pico2Board, 'VSYS', -5],
    [microbitBoard, '3V', -3.3],
    [microbitBoard, '3V', 5],
    [esp32camBoard, '5V', -5],
    [piZeroBoard, '5V', -5],
    [piZeroBoard, '3V3', 9],
  ] as const) {
    it(`${definition.id}: ${volts} V on ${rail} raises a Fault naming the board`, () => {
      const run = new Run(
        partsNetlist([part(definition, sketch(''), { [rail]: 'p' })], [V('s', 'p', '0', volts)]),
        { sampleInterval: 1e-3 },
      );
      const { faults } = run.advance(0.01);
      expect((faults ?? run.faults).some((f) => f.components.includes('b'))).toBe(true);
    });
  }
});

describe('ESP-01-style module: CH_PD must be wired HIGH (#279)', () => {
  const on = sketch('pinMode(2, OUTPUT);\ndigitalWrite(2, HIGH);');
  it('with CH_PD unconnected the chip stays off: GPIO 2 floats', () => {
    const sim = simulate([part(esp01Board, on, { GPIO2: 'g2' })], [R('r', 'g2', '0', 10_000)]);
    sim.advance(0.05);
    expect(sim.values().nodeVoltages['g2'] ?? 0).toBeLessThan(0.5);
  });

  it('with CH_PD wired to 3.3 V the Program runs', () => {
    const sim = simulate(
      [part(esp01Board, on, { GPIO2: 'g2', CH_PD: 'vcc', VCC: 'vcc' })],
      [R('r', 'g2', '0', 10_000)],
    );
    sim.advance(0.05);
    expect(sim.values().nodeVoltages['g2'] ?? 0).toBeGreaterThan(3);
  });
});

describe('D1 mini-style board: deep sleep wakes only with D0 wired to RST (#279)', () => {
  const program = `#include <ESP8266WiFi.h>\n${sketch(
    'Serial.begin(115200);\nSerial.println("awake");\nESP.deepSleep(500000);',
  )}`;
  const wakes = (pins: Record<string, string>) => {
    const sim = simulate([part(d1MiniBoard, program, pins, 'c')]);
    sim.advance(1.8);
    return serialOf(sim.takeMessages().messages).split('awake').length - 1;
  };
  it('without the wire it sleeps for ever after one wake', () => {
    expect(wakes({})).toBe(1);
  });
  it('with D0 wired to RST it wakes every half second', () => {
    expect(wakes({ D0: 'wake', RST: 'wake' })).toBeGreaterThanOrEqual(3);
  });
});

describe('ESP32-C3-style board: the BOOT button on GPIO 9 (#279)', () => {
  it('reads HIGH, then LOW while BOOT is pressed', () => {
    const program = `from machine import Pin
import time
boot = Pin(9, Pin.IN)
print(boot.value())
time.sleep(0.2)
print(boot.value())
`;
    const sim = simulate([part(esp32c3Board, program, {}, 'python')]);
    sim.advance(0.1);
    stimulus(sim, 'boot', true);
    sim.advance(0.4);
    expect(serialOf(sim.takeMessages().messages)).toBe('1\n0\n');
  });
});

describe('Pico 2-style board: 5 V-tolerant GPIO (#279)', () => {
  const fiveVoltsOn = (definition: ComponentDefinition, pin: string) => {
    const run = new Run(
      partsNetlist(
        [part(definition, sketch(`pinMode(${pin.slice(2)}, INPUT);`), { [pin]: 'in' })],
        [V('s', 'five', '0', 5), R('r', 'five', 'in', 1_000)],
      ),
      { sampleInterval: 1e-3 },
    );
    const { faults } = run.advance(0.05);
    return (faults ?? run.faults).some((f) => f.components.includes('b'));
  };
  it('5 V on GP15 is a Fault on the Pico-style board', () => {
    expect(fiveVoltsOn(picoBoard, 'GP15')).toBe(true);
  });
  it('5 V on GP15 is fine on the Pico 2-style board', () => {
    expect(fiveVoltsOn(pico2Board, 'GP15')).toBe(false);
  });
  it('but GP26, an ADC pin, is not 5 V tolerant', () => {
    expect(fiveVoltsOn(pico2Board, 'GP26')).toBe(true);
  });
});

describe('micro:bit-style board: the microbit module (#279)', () => {
  const run = (program: string, seconds = 0.2, before?: (sim: TransientSimulation) => void) => {
    const sim = simulate([part(microbitBoard, program, {}, 'python')]);
    before?.(sim);
    sim.advance(seconds);
    return { sim, text: serialOf(sim.takeMessages().messages) };
  };
  const lit = (sim: TransientSimulation, i: number) => current(sim, `led${i}`) > 1e-3;

  it('display.set_pixel lights one LED of the 25', () => {
    const { sim } = run('from microbit import *\ndisplay.set_pixel(1, 2, 9)\nsleep(1000)\n');
    expect(lit(sim, 11)).toBe(true);
    expect([...Array(25).keys()].filter((i) => lit(sim, i))).toEqual([11]);
  });

  it('display.show(Image) lights its pixels, and get_pixel reads them back', () => {
    const { sim, text } = run(
      'from microbit import *\ndisplay.show(Image.YES)\nprint(display.get_pixel(4, 1), display.get_pixel(0, 0))\nsleep(1000)\n',
    );
    expect(text).toBe('9 0\n');
    expect(lit(sim, 9)).toBe(true);
    expect(lit(sim, 0)).toBe(false);
  });

  it('button_a follows its Stimulus, and was_pressed counts once', () => {
    const program = `from microbit import *
print(button_a.is_pressed())
sleep(200)
print(button_a.is_pressed(), button_a.was_pressed(), button_a.was_pressed(), button_b.is_pressed())
`;
    const sim = simulate([part(microbitBoard, program, {}, 'python')]);
    sim.advance(0.1);
    stimulus(sim, 'buttonA', true);
    sim.advance(0.4);
    expect(serialOf(sim.takeMessages().messages)).toBe('False\nTrue True False False\n');
  });

  it('the accelerometer and compass read their Stimuli', () => {
    const program = `from microbit import *
sleep(100)
print(accelerometer.get_x() > 500, accelerometer.current_gesture(), compass.heading())
`;
    const { text } = run(program, 0.3, (sim) => {
      stimulus(sim, 'tiltX', 60);
      stimulus(sim, 'compass', 90);
    });
    expect(text).toBe('True right 90\n');
  });

  it('display.scroll runs the text across the LEDs and then clears them', () => {
    const { sim } = run('from microbit import *\ndisplay.scroll("Hi")\nsleep(5000)\n', 3);
    expect([...Array(25).keys()].some((i) => lit(sim, i))).toBe(false);
  });

  it('pin0 is the big ring 0, and read_analog reads it', () => {
    const { text } = run(
      'from microbit import *\nprint(pin0.read_analog())\n',
      0.1,
      () => undefined,
    );
    expect(Number(text)).toBeLessThan(50);
  });
});

describe('ESP32-CAM-style board: the camera sees the picture Stimulus (#279, ADR-0114)', () => {
  const program = `import camera
camera.init(0, format=camera.GRAYSCALE, framesize=camera.FRAME_96X96)
for i in range(2):
    frame = camera.capture()
    print(len(frame), sum(frame) // len(frame) > 60)
    time_ok = True
    import time
    time.sleep(0.5)
`;
  it('a bright picture, then the night picture, change what capture returns', () => {
    const sim = simulate([part(esp32camBoard, program, {}, 'python')]);
    sim.advance(0.2);
    stimulus(sim, 'picture', pictureIndex('night'));
    sim.advance(1.2);
    expect(serialOf(sim.takeMessages().messages)).toBe('9216 True\n9216 False\n');
  });

  it('capture before init is an OSError, as on the real board', () => {
    const sim = simulate([
      part(
        esp32camBoard,
        'import camera\ntry:\n    camera.capture()\nexcept OSError as e:\n    print("no camera")\n',
        {},
        'python',
      ),
    ]);
    sim.advance(0.1);
    expect(serialOf(sim.takeMessages().messages)).toBe('no camera\n');
  });

  it('the default Program turns the flash LED on in the dark', () => {
    const sim = simulate([part(esp32camBoard)]);
    sim.advance(1.5);
    expect(current(sim, 'ledFlash')).toBeLessThan(1e-5);
    stimulus(sim, 'picture', pictureIndex('night'));
    sim.advance(3);
    expect(current(sim, 'ledFlash')).toBeGreaterThan(1e-4);
  });
});

describe('Pi Zero-style board: requests on the pretend network (#279)', () => {
  it('requests.post reaches the Network monitor with no Wi-Fi code', () => {
    const program = `import requests
r = requests.post('http://sparkbench.local/door', data='open')
print(r.status_code)
`;
    const sim = simulate([part(piZeroBoard, program)]);
    sim.advance(3);
    const messages = sim.takeMessages().messages;
    expect(messages.filter((m) => m.type === 'network')).toEqual([
      expect.objectContaining({ component: 'b', method: 'POST', path: '/door' }),
    ]);
    expect(serialOf(messages)).toBe('200\n');
  });
});
