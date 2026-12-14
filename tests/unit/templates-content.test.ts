import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Template } from '../../src/learning/content/types';
import { validateContent } from '../../src/learning/content/validate';
import {
  audioComponents,
  builtInComponents,
  builtInDefinitions,
} from '../../src/model/definitions';
import {
  createMigrationRegistry,
  CURRENT_VERSION,
  migrations,
} from '../../src/model/persistence/migrations';
import { deserialise, serialise } from '../../src/model/persistence/serialise';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { TEMPLATE_TOPICS } from '../../src/learning/content/types';
import { layoutClashes } from './template-layout';

/**
 * Templates (#97, ADR-0052, ADR-0058, ADR-0059, ADR-0065, ADR-0072, ADR-0076): 256 ready-made Circuits stored as versioned
 * Circuit JSON in `content/templates/`, together using every built-in Component, laid out by `scripts/generate-templates.ts`. Each
 * must load through the save format, Run without a Fault, and keep loading when
 * the format moves on; the first six are also checked to do what their words say.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT).filter((f) => f.kind === 'templates');
const IDS = folders.map((f) => f.id);
/**
 * 120 Templates, then 89 more so that every parts-library Component is used (ADR-0059),
 * then one for each board module (#175, #176), the Pico-style Python and Pi/Mega boards
 * (#177, #178) and the Robot chassis and obstacle avoider (ADR-0072, ADR-0076),
 * then 15 Microcontroller boards Templates
 * (#185, #212, #237, #240, #242, `scripts/generate-board-content.ts`) and 4 Shield Templates (#280),
 * then 8 bus and Wi-Fi Templates (ADR-0063, ADR-0064), 3 MicroPython board Templates (#226,
 * #228), then 23 Screens and displays Templates (#229-#233, #254), then 25 Household wiring Templates
 * (#192-#198, #200-#202) written by `scripts/generate-household.ts`, then 5 for the IR
 * light sensors and line following (#235, #236), 8 light and colour sensor Templates (#237),
 * 4 IR remote Templates (#234), 13 input part Templates (#242) and 12 force, electrical,
 * water and body sensor Templates (#240), 15 motor Templates (#243), 10 weather sensor Templates
 * (#238), 20 shift register, multiplexer, level shifter, I/O expander, ADC, DAC and EEPROM
 * Templates (#245), 2 microSD card Templates (#248), 14 motion and position sensor Templates
 * (#239), 10 clock, GPS and RFID Templates (#241), 6 radio, MP3 player and Bluetooth Templates
 * (#223, #245, #247), 12 temperature and gas sensor Templates (#238), 2 Pi-style board
 * Templates: a DS18B20 read with w1thermsensor (#238) and an nRF24L01 link from pyrf24 to a
 * Pico (#245), the soldered perfboard Template (#304), then the Templates for the new Catalogue
 * entries of #263: 13 logic chip (#275), 13 light part and power module (#273, #244), 16 passive
 * and Microcontroller chip (#274, #269), 7 MOSFET, JFET and thyristor (#271, #272), 5 switch
 * part (#289), 8 household fitting and bulb (#291), 16 analogue and power (#246, #276), 6
 * stripboard, small breadboard and connector (#268, #290) and 17 driver, USB-serial and
 * actuator (#278, #288).
 */
// #284 displays and meters: + 16
// #279 boards: the board Templates go from 15 to 22.
// #277 data converters and memory chips: + 9
// #245 ICs and expanders: + 18
// #223/#247 radio and audio modules: + 6
// #241/#248 clocks, GPS, RFID and SD: + 10
// #279 part 2: 7 more Microcontroller boards Templates
// #280 Shields: + 4
// #282 light, motion and distance sensors: + 20
// #287 audio modules: + 6
// #281 body, temperature and air sensors: + 22
// #285 433 MHz, Bluetooth and LoRa modules: + 8
// #283 liquid, weather, sound and other sensors: + 10
// #304 the soldered perfboard Template (main): + 1
// #286 wired and network comms modules: + 14
// main's #263 entries (#275, #273, #274, #271, #289, #291, #246, #268, #278): the last nine
const TEMPLATE_COUNT =
  215 +
  22 +
  8 +
  3 +
  23 +
  25 +
  5 +
  8 +
  4 +
  13 +
  12 +
  15 +
  10 +
  10 +
  10 +
  2 +
  14 +
  10 +
  6 +
  12 +
  2 +
  // #284, #277, #279 part 2, #280, #282, #287, #281, #285, #283
  16 +
  9 +
  7 +
  4 +
  20 +
  6 +
  22 +
  8 +
  10 +
  1 +
  14 +
  13 +
  13 +
  16 +
  7 +
  5 +
  8 +
  16 +
  6 +
  17;

/**
 * Templates whose second of Run needs longer than the usual 20 s on a loaded
 * machine (ms). The Pico's geared stepper runs Python that switches four coils
 * every 3 ms for the whole second, each switch a landing for the solver: about
 * a second on an idle machine, but it has taken over 35 s with the other test
 * files running beside it. The check itself is the same second of Run.
 */
const RUN_TIMEOUT: Readonly<Record<string, number>> = {
  'pico-geared-stepper': 90_000,
  // Every Hall encoder edge of an N20 gear motor is a solver landing too (#243).
  'n20-encoder-c': 90_000,
  'n20-encoder-tb6612': 90_000,
  'robot-chassis-n20-encoders': 90_000,
  // #280 Shields: two L293D chips and a latch chip behind the motor, all solver landings.
  'motor-shield-dc-motor': 90_000,
  // Every edge of a 32.768 kHz Pierce oscillator is simulated (#274).
  'pierce-watch-crystal': 90_000,
};

function template(id: string): Template {
  const folder = folders.find((f) => f.id === id);
  const parsed = parseItem('templates', folder?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return parsed.value;
}

/** The Template's JSON as stored: `{ format, version, circuit }`. */
const saved = (id: string) =>
  (folders.find((f) => f.id === id)!.json as { circuit: Record<string, unknown> }).circuit;

/** Every word the app shows in a language: control names a Template may bold in that language. */
const uiWords = (locale: string) =>
  Object.values(
    JSON.parse(readFileSync(resolve(ROOT, `messages/${locale}.json`), 'utf8')) as Record<
      string,
      unknown
    >,
  )
    .filter((v): v is string => typeof v === 'string')
    .map((v) => {
      const escaped = v.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
      return new RegExp(`^${escaped.replace(/\\?\{\w+\\?\}/g, '.+')}$`);
    });
const UI_WORDS = new Map<string, RegExp[]>();
const shownInApp = (words: string, locale = 'en') => {
  if (!UI_WORDS.has(locale)) UI_WORDS.set(locale, uiWords(locale));
  return UI_WORDS.get(locale)!.some((pattern) => pattern.test(words));
};

const current = (samples: readonly Sample[], key: string) =>
  samples.map((s) => Math.abs(s.elements[key]!.current));
const average = (values: readonly number[]) => values.reduce((a, b) => a + b, 0) / values.length;

describe('Templates (#97)', () => {
  it(`has ${TEMPLATE_COUNT} Templates, numbered from 1 and grouped by topic`, () => {
    expect(IDS).toHaveLength(TEMPLATE_COUNT);
    const byOrder = IDS.map((id) => template(id)).sort((a, b) => a.order - b.order);
    expect(byOrder.map((t) => t.order)).toEqual(
      Array.from({ length: TEMPLATE_COUNT }, (_, i) => i + 1),
    );
    const topics = byOrder.map((t) => t.topic);
    expect(topics.filter((t, i) => t !== topics[i - 1])).toEqual(TEMPLATE_TOPICS);
  });

  // Content Circuits carry no labels, so the words tell same-kind buttons apart by
  // where they sit; these must stay left to right in this order.
  it.each([
    ['and-gate', ['button-a', 'button-b']],
    ['colour-buttons', ['red-button', 'green-button', 'blue-button']],
    ['series-parallel-buttons', ['a', 'b', 'c', 'd']],
    ['set-reset-latch', ['set-button', 'reset-button']],
  ])('%s keeps its buttons left to right, as its words say', (id, ids) => {
    const { components } = template(id).circuit;
    const column = (cid: string) => {
      const seat = components.find((c) => c.id === cid)!.placement;
      const pin = seat.type === 'board' ? seat.pins['1'] : undefined;
      return pin?.type === 'hole' ? Number(pin.holeId.slice(1)) : NaN;
    };
    const columns = ids.map(column);
    expect(columns).toEqual([...columns].sort((a, b) => a - b));
    expect(new Set(columns).size).toBe(ids.length);
  });

  it('uses every built-in Component in at least one Template (ADR-0059)', () => {
    const used = new Set(
      IDS.flatMap((id) => template(id).circuit.components.map((c) => c.definitionId)),
    );
    const unused = builtInComponents.map((d) => d.id).filter((id) => !used.has(id));
    expect(unused).toEqual([]);
  });

  it('keeps the six original Templates', () => {
    for (const id of [
      'traffic-light',
      'night-light',
      'heat-alarm',
      'flasher',
      'tone-generator',
      'pwm-dimmer',
    ])
      expect(IDS).toContain(id);
  });

  describe.each(IDS)('%s', (id) => {
    it('validates against the current save format and round-trips through it', () => {
      const stored = saved(id);
      expect(stored.format).toBe('sparkbench-circuit');
      expect(stored.version).toBe(CURRENT_VERSION);
      const loaded = deserialise(stored);
      expect(loaded.ok).toBe(true);
      const circuit = template(id).circuit;
      expect(deserialise(JSON.parse(JSON.stringify(serialise(circuit))))).toEqual({
        ok: true,
        value: circuit,
      });
    });

    // A second of a motor, relay or big capacitor Circuit can take a few seconds.
    it('Runs without a Fault', { timeout: RUN_TIMEOUT[id] ?? 20_000 }, () => {
      const run = runCircuit(template(id).circuit);
      run.until(1);
      expect(run.faults()).toEqual([]);
    });

    it('lays out with no body over another body or another Component’s Pins', () => {
      expect(layoutClashes(template(id).circuit)).toEqual([]);
    });

    it('names in bold only controls the app shows, in each language', () => {
      const { markdown } = folders.find((f) => f.id === id)!;
      const unknown = Object.entries(markdown).flatMap(([locale, text]) =>
        [...text.matchAll(/\*\*([^*]+)\*\*/g)]
          .map((b) => b[1]!)
          .filter((b) => !shownInApp(b, locale))
          .map((b) => `${locale}: ${b}`),
      );
      expect(unknown).toEqual([]);
    });
  });

  it('the flasher LED turns on and off by itself', () => {
    const run = runCircuit(template('flasher').circuit);
    const led = current(run.until(3).slice(-1500), 'led/d');
    expect(Math.max(...led)).toBeGreaterThan(0.005);
    expect(Math.min(...led)).toBeLessThan(1e-4);
  });

  it('the traffic light goes red, red and amber, green, amber', () => {
    const run = runCircuit(template('traffic-light').circuit);
    const states: string[] = [];
    for (const s of run.until(3.5)) {
      const lit = (k: string) => (Math.abs(s.elements[`${k}/d`]!.current) > 0.002 ? k : '');
      const state = ['red', 'amber', 'green'].map(lit).filter(Boolean).join('+');
      if (state && state !== states.at(-1)) states.push(state);
    }
    expect(states.slice(0, 5)).toEqual(['red', 'red+amber', 'green', 'amber', 'red']);
  });

  it('the night light is off in a bright room and on in the dark', () => {
    const run = runCircuit(template('night-light').circuit);
    expect(current(run.until(0.2), 'led/d').at(-1)).toBeLessThan(1e-4);
    run.stimulus('ldr', 'light', 1);
    expect(current(run.until(0.4), 'led/d').at(-1)).toBeGreaterThan(0.005);
  });

  it('the heat alarm is quiet at room temperature and sounds when hot', () => {
    const run = runCircuit(template('heat-alarm').circuit);
    const quiet = run.until(0.2).at(-1)!;
    expect(quiet.digital?.['buzzer']).toMatchObject({ powered: false });
    expect(Math.abs(quiet.elements['led/d']!.current)).toBeLessThan(1e-4);
    run.stimulus('thermistor', 'temperature', 80);
    const hot = run.until(0.4).at(-1)!;
    expect(hot.digital?.['buzzer']).toMatchObject({ powered: true, tone: 2300 });
    expect(Math.abs(hot.elements['led/d']!.current)).toBeGreaterThan(0.005);
    expect(run.faults()).toEqual([]);
  });

  it('the tone generator plays a note of about 690 Hz', () => {
    const run = runCircuit(template('tone-generator').circuit);
    const tone = Number(run.until(0.5).at(-1)!.digital?.['buzzer']?.['tone']);
    expect(tone).toBeGreaterThan(600);
    expect(tone).toBeLessThan(780);
  });

  it('the PWM dimmer knob sets the LED from dim to bright, without a Fault', () => {
    const run = runCircuit(template('pwm-dimmer').circuit);
    const middle = average(current(run.until(1).slice(-300), 'led/d'));
    run.setSetting('pot', 'wiper', 0);
    const dim = average(current(run.until(1.5).slice(-300), 'led/d'));
    run.setSetting('pot', 'wiper', 1);
    const bright = average(current(run.until(2).slice(-300), 'led/d'));
    expect(dim).toBeLessThan(middle / 4);
    expect(bright).toBeGreaterThan(middle * 1.5);
    expect(run.faults()).toEqual([]);
  });

  it('the bridge LED dims when one 1 kΩ resistor goes to 10 kΩ, and goes out when both do', () => {
    const run = runCircuit(template('bridge-balance').circuit);
    const lit = average(current(run.until(0.2).slice(-50), 'led/d'));
    run.setSetting('left-bottom', 'resistance', 10000);
    const dim = average(current(run.until(0.4).slice(-50), 'led/d'));
    run.setSetting('right-top', 'resistance', 10000);
    const out = average(current(run.until(0.6).slice(-50), 'led/d'));
    expect(lit).toBeGreaterThan(0.002);
    expect(dim).toBeLessThan(lit / 4);
    expect(dim).toBeGreaterThan(out);
    expect(out).toBeLessThan(1e-5);
  });
});

/** What a sound Component reports at the end of a run: tone (Hz) and whether it is heard. */
function heard(run: ReturnType<typeof runCircuit>, seconds: number, id: string) {
  const state = run.until(seconds).at(-1)!.digital?.[id];
  const tone = Number(state?.tone ?? 0);
  return tone > 0 && (state?.powered === true || state?.driven === true) ? tone : 0;
}

/** Every Template of `definitionId`s. */
const usedBy = (definitionId: string) =>
  IDS.filter((id) => template(id).circuit.components.some((c) => c.definitionId === definitionId));

describe('Sound and music Templates (ADR-0058)', () => {
  it('cover all twenty sound and music Components', () => {
    for (const definition of audioComponents)
      expect(usedBy(definition.id), definition.id).not.toHaveLength(0);
  });

  it.each([
    ['speaker-tone', 'speaker', 600, 800],
    ['piezo-beeper', 'piezo', 1700, 2100],
    ['earphone-listener', 'earphone', 400, 550],
    ['speaker-amplifier', 'speaker', 400, 550],
    ['musical-greeting-card', 'piezo', 600, 700],
    ['music-box', 'music-box', 250, 270],
    ['siren', 'siren', 600, 1400],
    ['door-alarm', 'sounder', 2900, 3100],
    ['telephone-ring', 'ringer', 390, 460],
    ['metronome', 'metronome', 1700, 1800],
    ['rain-maker', 'noise', 1000, 2000],
    ['theremin', 'theremin', 500, 650],
    ['pitch-knob-synth', 'vco', 300, 400],
  ])('%s sounds by itself: %s plays %d–%d Hz', (id, component, low, high) => {
    const run = runCircuit(template(id).circuit);
    // Inside the first click, and the first ring; half a second in for the rest.
    const at: Record<string, number> = { metronome: 0.05, 'telephone-ring': 0.3 };
    const tone = heard(run, at[id] ?? 0.5, component);
    expect(tone).toBeGreaterThanOrEqual(low);
    expect(tone).toBeLessThanOrEqual(high);
    expect(run.faults()).toEqual([]);
  });

  it.each([
    ['one-note-instrument', 'button', 'tone', 440],
    ['school-bell', 'button', 'bell', 940],
    ['ding-dong-doorbell', 'button', 'chime', 659],
    ['laser-blaster', 'button', 'effects', 200],
    ['drum-pads', 'kick-button', 'kick', 45],
    ['drum-pads', 'snare-button', 'snare', 1800],
    ['mini-piano', 'g-button', 'keyboard', 390],
  ])('%s is silent until %s is pressed, then %s sounds', (id, buttonId, component, atLeast) => {
    const run = runCircuit(template(id).circuit);
    expect(heard(run, 0.2, component)).toBe(0);
    run.stimulus(buttonId, 'pressed', true);
    expect(heard(run, 0.25, component)).toBeGreaterThanOrEqual(atLeast);
    expect(run.faults()).toEqual([]);
  });

  it('the music box changes tune when its Setting changes during the Run', () => {
    const run = runCircuit(template('music-box').circuit);
    expect(heard(run, 0.2, 'music-box')).toBeCloseTo(261.63, 0);
    run.setSetting('music-box', 'tune', 'ode');
    expect(heard(run, 0.3, 'music-box')).toBeCloseTo(329.63, 0);
  });

  it('the step sequencer, clocked by the 555, steps through different notes', () => {
    const run = runCircuit(template('step-sequencer').circuit);
    const notes = new Set(
      run
        .until(3)
        .map((s) => Math.round(Number(s.digital?.['sequencer']?.tone ?? 0)))
        .filter((t) => t > 0),
    );
    expect(notes.size).toBeGreaterThanOrEqual(4);
  });
});

describe('Templates when the save format changes (#97)', () => {
  it('migrate cleanly when the format version is bumped', () => {
    // The next version, with its migration: Templates stored now are then one version old.
    let migrated = 0;
    const bumped = createMigrationRegistry(CURRENT_VERSION + 1, [
      ...migrations,
      {
        from: CURRENT_VERSION,
        migrate: (circuit) => {
          migrated += 1;
          return circuit;
        },
      },
    ]);
    for (const id of IDS) {
      const result = parseItem('templates', folders.find((f) => f.id === id)!.json, bumped);
      expect(result.ok, id).toBe(true);
      expect(result.ok && result.value.circuit).toEqual(template(id).circuit);
    }
    expect(migrated).toBe(IDS.length);
    // The whole content check passes under the new version too.
    const items = readContent(ROOT);
    expect(validateContent(items, { definitions: builtInDefinitions, registry: bumped })).toEqual(
      [],
    );
    // It parses every Template and validates all the content: slow under a full parallel run.
  }, 30_000);

  it('a Template written in an older format version migrates to the same Circuit', () => {
    for (const id of IDS) {
      for (let version = 1; version < CURRENT_VERSION; version += 1) {
        const result = deserialise({ ...saved(id), version });
        expect(result.ok, `${id} v${version}`).toBe(true);
        expect(result.ok && result.value).toEqual(template(id).circuit);
      }
    }
  });
});
