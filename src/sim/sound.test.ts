import { describe, expect, it } from 'vitest';
import {
  audioComponents,
  doorbellChime,
  keyboardModule,
  melody,
  melodyIc,
  midiHz,
  musicBox,
  piezoDisc,
  scoreIndex,
  SCORES,
  sirenModule,
  speaker,
  stepSequencer,
  thereminModule,
  vcoModule,
  VCO_BASE_HZ,
  type ElectricalElement,
  type SettingValue,
} from '../model';
import { R, V } from './testing/elements';
import { partsNetlist } from './testing/parts';
import { Run } from './run';
import { scoreAt, thereminHz, vcoHz } from './sound';
import { TransientSimulation } from './transient';

/** ADR-0058: the sound modules and transducers, and what they report as they play. */

const score = (id: string) => SCORES[scoreIndex(id)]!;

describe('scores', () => {
  it('[unit] parses a melody: pitches, lengths and rests', () => {
    expect(melody('A4 C5/2 r/0.5')).toEqual([
      { hz: 440, beats: 1, detached: true },
      { hz: 523.25, beats: 2, detached: true },
      { hz: 0, beats: 0.5 },
    ]);
    expect(() => melody('H4')).toThrow();
  });

  it('[unit] plays the note at each moment, at the tempo, looping or once', () => {
    const scale = score('scale');
    expect(scoreAt(scale, 0.1, 60, 0, false).hz).toBeCloseTo(midiHz(60));
    expect(scoreAt(scale, 1.1, 60, 0, false).hz).toBeCloseTo(midiHz(62));
    // Twice the tempo: the second note comes after half a second.
    expect(scoreAt(scale, 0.6, 120, 0, false).hz).toBeCloseTo(midiHz(62));
    const length = scale.notes.reduce((s, n) => s + n.beats, 0);
    expect(scoreAt(scale, length + 0.1, 60, 0, false).hz).toBe(0);
    expect(scoreAt(scale, length + 0.1, 60, 0, true).hz).toBeCloseTo(midiHz(60));
  });

  it('[unit] leaves a short gap at the end of each melody note, so repeats are heard apart', () => {
    const twinkle = score('twinkle');
    expect(scoreAt(twinkle, 0.5, 60, 0, true).hz).toBeGreaterThan(0);
    expect(scoreAt(twinkle, 0.97, 60, 0, true).hz).toBe(0);
    expect(scoreAt(twinkle, 1.02, 60, 0, true).hz).toBeGreaterThan(0);
  });

  it('[unit] glides a siren and trills a bell', () => {
    const siren = score('siren');
    expect(scoreAt(siren, 0, 60, 3, true).hz).toBeCloseTo(600);
    expect(scoreAt(siren, 1.19, 60, 3, true).hz).toBeGreaterThan(1350);
    expect(scoreAt(siren, 2.39, 60, 3, true).hz).toBeLessThan(650);
    const bell = score('bell');
    const tones = new Set(
      Array.from({ length: 20 }, (_, i) => scoreAt(bell, i * 0.02, 60, 2, true).hz),
    );
    expect(tones).toEqual(new Set([1050, 940]));
  });

  it('[unit] a drum note can use its own waveform: the snare is noise', () => {
    expect(scoreAt(score('snare'), 0.01, 60, 1, false).wave).toBe(4);
    expect(scoreAt(score('kick'), 0.01, 60, 0, false).wave).toBe(1);
  });

  it('[unit] a theremin rises three octaves as the hand comes in; a VCO an octave a volt', () => {
    expect(thereminHz(50)).toBeCloseTo(200);
    expect(thereminHz(0)).toBeCloseTo(1600);
    expect(thereminHz(100)).toBeCloseTo(200);
    expect(vcoHz(VCO_BASE_HZ, 0)).toBeCloseTo(VCO_BASE_HZ);
    expect(vcoHz(VCO_BASE_HZ, 2)).toBeCloseTo(VCO_BASE_HZ * 4);
  });
});

/** A module on a supply, with optional Settings, Stimuli and signal Pins wired to nodes. */
function moduleRun(
  definition: (typeof audioComponents)[number],
  options: {
    volts?: number;
    settings?: Record<string, SettingValue>;
    stimuli?: Record<string, number | boolean>;
    pins?: Record<string, string>;
    extra?: ElectricalElement[];
  } = {},
) {
  return new Run(
    partsNetlist(
      [
        {
          id: 'U1',
          definition,
          pins: { vcc: 'vcc', gnd: '0', ...options.pins },
          ...(options.settings && { settings: options.settings }),
          ...(options.stimuli && { stimuli: options.stimuli }),
        },
      ],
      [V('Vs', 'vcc', '0', options.volts ?? 5), ...(options.extra ?? [])],
    ),
  );
}

const stateAt = (run: Run, t: number) => {
  const samples = run.advance(t, undefined, { exact: true }).samples;
  return samples.at(-1)!.digital!['U1']!;
};

describe('sound modules', () => {
  it('[unit] there are twenty, all in the Sound & music group', () => {
    expect(audioComponents).toHaveLength(20);
    expect(new Set(audioComponents.map((c) => c.group))).toEqual(new Set(['audio']));
  });

  it('[unit] a siren sounds while powered, louder on a fuller supply', () => {
    const run = moduleRun(sirenModule, { volts: 9 });
    const state = stateAt(run, 0.6);
    expect(state.powered).toBe(true);
    expect(Number(state.tone)).toBeGreaterThan(600);
    expect(state.wave).toBe(3);
    expect(state.volume).toBe(1);
    const quiet = stateAt(moduleRun(sirenModule, { volts: 3 }), 0.1);
    expect(Number(quiet.volume)).toBeCloseTo(3 / 9, 2);
  });

  it('[unit] the music box plays the chosen tune, and a live Setting change is heard at once', () => {
    const netlist = (tune: string) =>
      partsNetlist(
        [{ id: 'U1', definition: musicBox, pins: { vcc: 'vcc', gnd: '0' }, settings: { tune } }],
        [V('Vs', 'vcc', '0', 5)],
      );
    const run = new Run(netlist('twinkle'));
    // Twinkle starts on C4; Ode to Joy on E4.
    expect(Number(stateAt(run, 0.2).tone)).toBeCloseTo(midiHz(60), 0);
    const odeBlock = netlist('ode').digital!.filter((d) => d.component === 'U1');
    run.setElements([], odeBlock);
    expect(Number(stateAt(run, 0.25).tone)).toBeCloseTo(midiHz(64), 0);
  });

  it('[unit] a doorbell chime plays once per rising edge on TRIG, then falls silent', () => {
    const run = moduleRun(doorbellChime, {
      pins: { trig: 'trig' },
      extra: [V('Vt', 'press', '0', 0), R('Rt', 'press', 'trig', 100)],
    });
    expect(Number(stateAt(run, 0.1).tone)).toBe(0);
    run.setElements([V('Vt', 'press', '0', 5)]);
    expect(Number(stateAt(run, 0.2).tone)).toBeCloseTo(midiHz(76), 0);
    run.setElements([V('Vt', 'press', '0', 0)]);
    // Ding (0.75 s at 120 BPM), then dong.
    expect(Number(stateAt(run, 1.2).tone)).toBeCloseTo(midiHz(72), 0);
    expect(Number(stateAt(run, 2.5).tone)).toBe(0);
  });

  it('[unit] the keyboard plays the highest key held, an octave lower when set to 3', () => {
    const run = moduleRun(keyboardModule, {
      pins: { k1: 'vcc', k5: 'vcc' },
      settings: { octave: 3 },
    });
    expect(Number(stateAt(run, 0.05).tone)).toBeCloseTo(midiHz(67 - 12), 1);
  });

  it('[unit] a theremin follows the hand distance Stimulus', () => {
    const run = moduleRun(thereminModule, { stimuli: { hand: 50 } });
    expect(Number(stateAt(run, 0.05).tone)).toBeCloseTo(200);
    run.setStimulus('U1', 'hand', 0);
    expect(Number(stateAt(run, 0.1).tone)).toBeCloseTo(1600);
  });

  it('[unit] a VCO plays an octave higher for each volt on CV', () => {
    const run = moduleRun(vcoModule, {
      pins: { cv: 'cv' },
      extra: [V('Vcv', 'cv', '0', 1)],
    });
    expect(Number(stateAt(run, 0.05).tone)).toBeCloseTo(VCO_BASE_HZ * 2, 0);
    run.setElements([V('Vcv', 'cv', '0', 3)]);
    expect(Number(stateAt(run, 0.1).tone)).toBeCloseTo(VCO_BASE_HZ * 8, 0);
  });

  it('[unit] a step sequencer plays its next note on each clock edge', () => {
    const run = moduleRun(stepSequencer, {
      pins: { clk: 'clk' },
      extra: [V('Vc', 'clk', '0', 0)],
    });
    const arpeggio = score('arpeggio').notes.map((n) => n.hz);
    const heard: number[] = [];
    for (let i = 0; i < 4; i += 1) {
      run.setElements([V('Vc', 'clk', '0', 5)]);
      const state = stateAt(run, 0.25 * i + 0.05);
      heard.push(Number(state.tone));
      expect(state.step).toBe(i + 1);
      run.setElements([V('Vc', 'clk', '0', 0)]);
      stateAt(run, 0.25 * i + 0.2);
    }
    expect(heard.map(Math.round)).toEqual(arpeggio.slice(0, 4).map(Math.round));
  });
});

describe('transducers and the melody IC', () => {
  it('[unit] the melody IC drives a piezo with its tune: the piezo hears changing notes', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          { id: 'U1', definition: melodyIc, pins: { out: 'out', vdd: 'vcc', vss: '0' } },
          { id: 'PZ', definition: piezoDisc, pins: { positive: 'out', negative: '0' } },
        ],
        [V('Vs', 'vcc', '0', 3)],
      ),
      { sampleInterval: 1e-3 },
    );
    const samples = sim.advance(4);
    expect(sim.result.status).toBe('ok');
    const tones = new Set(
      samples.map((s) => Math.round(Number(s.digital?.['PZ']?.tone ?? 0))).filter((t) => t > 0),
    );
    // Jingle Bells opens on E5, and reaches G5, C5 and D5 within four seconds.
    for (const note of [76, 79, 72, 74]) expect(tones).toContain(Math.round(midiHz(note)));
    // The chip itself makes no sound.
    expect(samples.at(-1)!.digital?.['U1']?.tone).toBe(0);
  });

  it('[unit] a speaker hears a 0.5 V drive that a buzzer would not', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [{ id: 'LS', definition: speaker, pins: { positive: 'in', negative: '0' } }],
        [
          {
            id: 'Vg',
            kind: 'voltageSource',
            nodes: ['g', '0'],
            voltage: 0,
            waveform: { shape: 'square', frequency: 500, amplitude: 0.5, offset: 0.5 },
          },
          R('Rs', 'g', 'in', 1),
        ],
      ),
      { sampleInterval: 1e-4 },
    );
    const last = sim.advance(0.05).at(-1)!;
    expect(Number(last.digital?.['LS']?.tone)).toBeCloseTo(500, -1);
    expect(last.digital?.['LS']?.driven).toBe(true);
  });
});
