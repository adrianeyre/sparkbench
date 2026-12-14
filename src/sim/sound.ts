import {
  SCORES,
  SOUND_MODES,
  DETACH_FRACTION,
  DETACH_MAX_SECONDS,
  SOUND_WAVES,
  THEREMIN,
  TRILL_SECONDS,
  midiHz,
  type Score,
} from '../model';
import type { LogicContext, LogicModel } from './logic';

/**
 * The `soundModule` digital block (ADR-0058): a sound chip that reports the
 * tone it is playing at any moment, as `tone` (Hz, 0 for silence), `wave`
 * (a `SOUND_WAVES` index) and `volume` (0–1, from the supply). The Bench
 * plays that through the audio system; tests read it from the samples.
 *
 * Scores are computed from the time, not stepped, so a sound module adds no
 * solver events of its own, except a VCO (which reads its CV every few
 * milliseconds) and the melody IC (which drives its OUT Pin at audio rate).
 */

/** Quietest and highest tones reported (Hz), as for a buzzer. */
const MIN_HZ = 20;
const MAX_HZ = 20_000;
/** How often a VCO reads its control voltage (s). */
export const VCO_POLL_SECONDS = 0.005;
/** A step sequencer's note lasts this fraction of the clock period (or this long, s, at first). */
const GATE_FRACTION = 0.7;
const FIRST_GATE_SECONDS = 0.15;
/** Lowest volume a powered module plays at, so a low supply is quiet but still heard. */
const MIN_VOLUME = 0.2;

interface Sounding {
  readonly hz: number;
  readonly wave: number;
}

const SILENT: Sounding = { hz: 0, wave: 0 };

const clampHz = (hz: number) => (hz >= MIN_HZ && hz <= MAX_HZ ? hz : 0);

/** The total length of a score in beats. */
function scoreBeats(score: Score): number {
  return score.notes.reduce((sum, n) => sum + n.beats, 0);
}

/**
 * What a score is playing `seconds` after it started, at `tempo` beats a
 * minute. Past its end it is silent, unless it loops.
 */
export function scoreAt(
  score: Score,
  seconds: number,
  tempo: number,
  defaultWave: number,
  loop: boolean,
): Sounding {
  if (seconds < 0 || tempo <= 0) return SILENT;
  const beat = 60 / tempo;
  const total = scoreBeats(score);
  let position = seconds / beat;
  if (position >= total) {
    if (!loop || total <= 0) return SILENT;
    position %= total;
  }
  for (const note of score.notes) {
    if (position < note.beats) {
      if (note.hz <= 0) return SILENT;
      if (note.detached) {
        const gap = Math.min(note.beats * DETACH_FRACTION, DETACH_MAX_SECONDS / beat);
        if (position > note.beats - gap) return SILENT;
      }
      const wave = note.wave === undefined ? defaultWave : SOUND_WAVES.indexOf(note.wave);
      const fraction = position / note.beats;
      let hz = note.hz;
      if (note.to !== undefined) hz = note.hz * (note.to / note.hz) ** fraction;
      else if (note.alt !== undefined && Math.floor((position * beat) / TRILL_SECONDS) % 2 === 1)
        hz = note.alt;
      return { hz, wave };
    }
    position -= note.beats;
  }
  return SILENT;
}

/** The pitch a theremin plays with a hand `cm` from its antenna. */
export function thereminHz(cm: number): number {
  const closeness = 1 - Math.min(Math.max(cm, 0), THEREMIN.rangeCm) / THEREMIN.rangeCm;
  return THEREMIN.lowHz * 2 ** (closeness * THEREMIN.octaves);
}

/** The pitch a VCO plays for a control voltage: one octave per volt. */
export function vcoHz(base: number, volts: number): number {
  return clampHz(base * 2 ** Math.max(volts, 0));
}

export function soundModule(params: Readonly<Record<string, number>>): LogicModel {
  const score = () => SCORES[params.score ?? 0] ?? SCORES[0]!;
  const mode = params.mode ?? SOUND_MODES.score;
  /** When the current sound started (power-on, a trigger or a clock edge); null: not playing. */
  let start: number | null = null;
  let supply = 0;
  let stimuli: Readonly<Record<string, unknown>> = {};
  let keys: Readonly<Record<string, boolean>> = {};
  let cv = 0;
  // Step sequencer.
  let step = -1;
  let gate = FIRST_GATE_SECONDS;
  // Melody IC: which run of wakes is current (a new one starts at each power-on).
  let generation = 0;
  let high = false;

  const playing = (time: number): Sounding => {
    const wave = params.wave ?? 0;
    switch (mode) {
      case SOUND_MODES.score:
        if (start === null) return SILENT;
        return scoreAt(score(), time - start, params.tempo ?? 120, wave, params.trigger !== 1);
      case SOUND_MODES.tone:
        return start === null ? SILENT : { hz: params.frequency ?? 440, wave };
      case SOUND_MODES.theremin: {
        if (start === null) return SILENT;
        const cm = Number(stimuli.hand ?? THEREMIN.rangeCm);
        return { hz: thereminHz(cm), wave };
      }
      case SOUND_MODES.vco:
        return start === null ? SILENT : { hz: vcoHz(params.base ?? 65.41, cv), wave };
      case SOUND_MODES.keys: {
        if (start === null) return SILENT;
        for (let k = 8; k >= 1; k -= 1) {
          if (!keys[`k${k}`]) continue;
          const midi = [60, 62, 64, 65, 67, 69, 71, 72][k - 1]! + ((params.octave ?? 4) - 4) * 12;
          return { hz: midiHz(midi), wave };
        }
        return SILENT;
      }
      case SOUND_MODES.sequencer: {
        if (start === null || step < 0 || time - start > gate) return SILENT;
        const notes = score().notes;
        return { hz: notes[step % notes.length]!.hz, wave };
      }
      default:
        return SILENT;
    }
  };

  /** Melody IC: flips OUT, and wakes again half a period later (or at the next note). */
  const drive = (ctx: LogicContext) => {
    if (start === null) return;
    const beat = 60 / (params.tempo ?? 120);
    const sounding = scoreAt(score(), ctx.time - start, params.tempo ?? 120, 0, true);
    if (sounding.hz <= 0) {
      high = false;
      ctx.drive('out', false);
      ctx.wake(ctx.time + beat / 8, `edge:${generation}`);
      return;
    }
    high = !high;
    ctx.drive('out', high);
    ctx.wake(ctx.time + 1 / (2 * sounding.hz), `edge:${generation}`);
  };

  return {
    update(ctx, cause) {
      supply = ctx.supply;
      stimuli = ctx.stimuli;
      keys = ctx.inputs;
      const rising = (input: string) => ctx.inputs[input] === true && ctx.previous[input] !== true;
      switch (cause.type) {
        case 'power':
          generation += 1;
          high = false;
          step = -1;
          start = params.trigger === 1 || mode === SOUND_MODES.sequencer ? null : ctx.time;
          if (mode === SOUND_MODES.vco) {
            cv = ctx.voltage('cv');
            ctx.wake(ctx.time + VCO_POLL_SECONDS, 'poll');
          }
          if (mode === SOUND_MODES.drive) drive(ctx);
          return;
        case 'inputs':
          if (params.trigger === 1 && rising('trig')) start = ctx.time;
          if (mode === SOUND_MODES.sequencer && rising('clk')) {
            if (start !== null) gate = Math.max((ctx.time - start) * GATE_FRACTION, 0.01);
            start = ctx.time;
            step += 1;
          }
          return;
        case 'wake':
          if (cause.tag === 'poll' && mode === SOUND_MODES.vco) {
            cv = ctx.voltage('cv');
            ctx.wake(ctx.time + VCO_POLL_SECONDS, 'poll');
          }
          if (cause.tag === `edge:${generation}` && mode === SOUND_MODES.drive) drive(ctx);
          return;
        default:
          return;
      }
    },
    report(time) {
      const { hz, wave } = playing(time);
      const tone = clampHz(hz);
      const volume = tone > 0 ? Math.min(1, Math.max(MIN_VOLUME, supply / (params.volts ?? 5))) : 0;
      return {
        tone,
        wave,
        volume,
        ...(mode === SOUND_MODES.sequencer && { step: step < 0 ? 0 : (step % 8) + 1 }),
      };
    },
  };
}
