import { readStored, writeStored } from '../storage';

/**
 * The audio system (#76, PRD §7 Audio): one shared Web Audio context for the
 * whole app, muted by default.
 *
 * Browsers (iOS Safari above all) only let a page start audio from a user
 * gesture, so no AudioContext exists until the user turns sound on, or, when
 * sound was left on last time, until their first tap or key press. Muting
 * stops every sound at once and suspends the context.
 *
 * The UI tells it which Components should be sounding (by Component id, with
 * a frequency and, for sound modules (ADR-0058), a waveform and volume) and
 * asks for a relay click; it keeps one voice per sounding Component: an
 * oscillator, or filtered noise for a drum or a noise module.
 */
export const AUDIO_KEY = 'sparkbench.sound';

/** Buzzers are loud: keep them well below full scale. */
const TONE_GAIN = 0.06;
/** I2S audio (#270): samples are full scale, so keep them as quiet as a buzzer. */
const PCM_GAIN = 0.2;
/** How far ahead of now a block of I2S audio starts when nothing is queued (s). */
const PCM_LEAD = 0.05;
/** A block that would start further ahead than this (the Run outpacing real time) is dropped (s). */
const PCM_MAX_AHEAD = 0.5;
const CLICK_GAIN = 0.35;
/** A relay click: a few milliseconds of decaying noise. */
const CLICK_SECONDS = 0.025;

export type AudioContextFactory = () => AudioContext | null;

const browserFactory: AudioContextFactory = () => {
  const Ctor =
    typeof window === 'undefined'
      ? undefined
      : (window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
  try {
    return Ctor ? new Ctor() : null;
  } catch {
    return null;
  }
};

/** The waveforms a voice can play, in the solver's `SOUND_WAVES` order. */
export const VOICE_WAVES = ['square', 'sine', 'triangle', 'sawtooth', 'noise'] as const;
export type VoiceWave = (typeof VOICE_WAVES)[number];

/** What one Component should be sounding. A bare number is a square wave at full volume. */
export interface Voice {
  readonly frequency: number;
  readonly wave?: VoiceWave;
  /** 0–1. */
  readonly volume?: number;
}

/** Square and sawtooth waves sound much louder than a sine at the same level. */
const WAVE_GAIN: Readonly<Record<VoiceWave, number>> = {
  square: 1,
  sawtooth: 1.2,
  triangle: 2.5,
  sine: 3,
  noise: 2,
};
/** Smooths pitch changes between frames (s), so a siren glides instead of stepping. */
const GLIDE_SECONDS = 0.01;
/** Seconds of looped noise a noise voice plays. */
const NOISE_SECONDS = 1;

interface Tone {
  /** An oscillator, or a looped noise buffer. */
  readonly source: OscillatorNode | AudioBufferSourceNode;
  /** The noise voice's band-pass filter, whose centre follows the frequency. */
  readonly filter: BiquadFilterNode | null;
  readonly gain: GainNode;
  readonly wave: VoiceWave;
  frequency: number;
  volume: number;
}

const asVoice = (voice: number | Voice): Required<Voice> =>
  typeof voice === 'number'
    ? { frequency: voice, wave: 'square', volume: 1 }
    : { frequency: voice.frequency, wave: voice.wave ?? 'square', volume: voice.volume ?? 1 };

export class AudioSystem {
  /** Muted unless the user turned sound on (remembered). */
  muted = $state(true);
  /** Relay clicks played (for tests and the Settings page's status). */
  clicks = $state(0);
  #context: AudioContext | null = null;
  readonly #factory: AudioContextFactory;
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- audio nodes, never rendered
  readonly #tones = new Map<string, Tone>();
  /** Voices that should be sounding, even while muted, so unmuting brings them back. */
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- never rendered
  #wanted = new Map<string, Required<Voice>>();
  #noise: AudioBuffer | null = null;
  /** Each Component's I2S audio: when its next block starts (context time), and what is playing. */
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- audio nodes, never rendered
  readonly #pcm = new Map<string, number>();
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- audio nodes, never rendered
  readonly #pcmSources = new Set<AudioBufferSourceNode>();
  /** Blocks of I2S audio played (for tests). */
  pcmBlocks = 0;

  constructor(factory: AudioContextFactory = browserFactory) {
    this.#factory = factory;
    this.muted = readStored(AUDIO_KEY) !== 'on';
  }

  /** True once the shared AudioContext exists (never before a user gesture). */
  get contextCreated(): boolean {
    return this.#context !== null;
  }

  /** Turns sound on or off. Call it from the click or key press that asked for it. */
  setMuted(muted: boolean): void {
    this.muted = muted;
    writeStored(AUDIO_KEY, muted ? 'off' : 'on');
    if (muted) {
      this.#stopAll();
      void this.#context?.suspend().catch(() => {});
    } else {
      this.unlock();
    }
  }

  /**
   * A user gesture happened. If sound is on, this is when the context may be
   * created and resumed; then any buzzers that should be sounding start.
   */
  unlock(): void {
    if (this.muted) return;
    if (!this.#context) this.#context = this.#factory();
    const context = this.#context;
    if (!context) return;
    if (context.state !== 'running') void context.resume().catch(() => {});
    this.#sync();
  }

  /** What should be sounding now: Component id → frequency (Hz), or a full Voice. */
  setTones(tones: ReadonlyMap<string, number | Voice>): void {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- never rendered
    this.#wanted = new Map(
      [...tones].map(([id, v]) => [id, asVoice(v)] as const).filter(([, v]) => v.frequency > 0),
    );
    this.#sync();
  }

  /** A relay's contacts changed over: a short click. */
  click(): void {
    const context = this.#context;
    if (this.muted || !context) return;
    const length = Math.max(1, Math.floor(context.sampleRate * CLICK_SECONDS));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      // Deterministic noise (no Math.random in the app), decaying fast.
      const noise = Math.sin(i * 12.9898) * 43758.5453;
      data[i] = (noise - Math.floor(noise) - 0.5) * 2 * (1 - i / length) ** 3;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    const gain = context.createGain();
    gain.gain.value = CLICK_GAIN;
    source.connect(gain).connect(context.destination);
    source.start();
    this.clicks += 1;
  }

  /**
   * Samples an I2S amplifier played during the Run (#270), mono, −1 to 1, at
   * `rate`: queued after the Component's last block, so a stream plays
   * smoothly. Nothing plays while muted or before the context exists
   * (ADR-0042); a block too far ahead of real time is dropped.
   */
  playSamples(id: string, samples: readonly number[], rate: number): void {
    const context = this.#context;
    if (this.muted || !context || samples.length === 0 || !(rate > 0)) return;
    const now = context.currentTime;
    let at = this.#pcm.get(id) ?? 0;
    if (at < now) at = now + PCM_LEAD;
    if (at > now + PCM_MAX_AHEAD) return;
    let buffer: AudioBuffer;
    try {
      buffer = context.createBuffer(1, samples.length, rate);
    } catch {
      return; // A rate the browser can't play.
    }
    buffer.getChannelData(0).set(samples);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const gain = context.createGain();
    gain.gain.value = PCM_GAIN;
    source.connect(gain).connect(context.destination);
    source.start(at);
    this.#pcmSources.add(source);
    source.onended = () => this.#pcmSources.delete(source);
    this.#pcm.set(id, at + samples.length / rate);
    this.pcmBlocks += 1;
  }

  /** Tones playing now, Component id → frequency (Hz). Empty while muted. */
  activeTones(): Record<string, number> {
    return Object.fromEntries([...this.#tones].map(([id, tone]) => [id, tone.frequency]));
  }

  #sync(): void {
    const context = this.#context;
    if (this.muted || !context) {
      this.#stopAll();
      return;
    }
    for (const [id, tone] of this.#tones) {
      const wanted = this.#wanted.get(id);
      // A changed waveform needs a new source; anything else changes in place.
      if (wanted && wanted.wave === tone.wave) continue;
      this.#stop(tone);
      this.#tones.delete(id);
    }
    for (const [id, voice] of this.#wanted) {
      const playing = this.#tones.get(id);
      if (playing) {
        if (playing.frequency !== voice.frequency) {
          this.#setFrequency(context, playing, voice.frequency);
          playing.frequency = voice.frequency;
        }
        if (playing.volume !== voice.volume) {
          playing.gain.gain.value = gainFor(voice);
          playing.volume = voice.volume;
        }
        continue;
      }
      const tone = this.#start(context, voice);
      if (tone) this.#tones.set(id, tone);
    }
  }

  #start(context: AudioContext, voice: Required<Voice>): Tone | null {
    const gain = context.createGain();
    gain.gain.value = gainFor(voice);
    if (voice.wave === 'noise') {
      if (typeof context.createBiquadFilter !== 'function') return null;
      const source = context.createBufferSource();
      source.buffer = this.#noiseBuffer(context);
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = voice.frequency;
      filter.Q.value = 0.7;
      source.connect(filter).connect(gain).connect(context.destination);
      source.start();
      return {
        source,
        filter,
        gain,
        wave: voice.wave,
        frequency: voice.frequency,
        volume: voice.volume,
      };
    }
    const oscillator = context.createOscillator();
    oscillator.type = voice.wave;
    oscillator.frequency.value = voice.frequency;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    return {
      source: oscillator,
      filter: null,
      gain,
      wave: voice.wave,
      frequency: voice.frequency,
      volume: voice.volume,
    };
  }

  #setFrequency(context: AudioContext, tone: Tone, frequency: number): void {
    const param = tone.filter ? tone.filter.frequency : (tone.source as OscillatorNode).frequency;
    if (typeof param.setTargetAtTime === 'function')
      param.setTargetAtTime(frequency, context.currentTime, GLIDE_SECONDS);
    else param.setValueAtTime(frequency, context.currentTime);
  }

  /** One second of deterministic white noise (no Math.random in the app), made once. */
  #noiseBuffer(context: AudioContext): AudioBuffer {
    if (this.#noise) return this.#noise;
    const length = Math.floor(context.sampleRate * NOISE_SECONDS);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const noise = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      data[i] = (noise - Math.floor(noise) - 0.5) * 2;
    }
    this.#noise = buffer;
    return buffer;
  }

  #stop(tone: Tone): void {
    try {
      tone.gain.gain.value = 0;
      tone.source.stop();
      tone.source.disconnect();
      tone.filter?.disconnect();
      tone.gain.disconnect();
    } catch {
      // Already stopped.
    }
  }

  #stopAll(): void {
    for (const tone of this.#tones.values()) this.#stop(tone);
    this.#tones.clear();
    for (const source of this.#pcmSources) {
      try {
        source.stop();
      } catch {
        // Already stopped.
      }
    }
    this.#pcmSources.clear();
    this.#pcm.clear();
  }
}

/** A voice's gain: buzzers are loud, so all stay well below full scale. */
function gainFor(voice: Required<Voice>): number {
  return TONE_GAIN * WAVE_GAIN[voice.wave] * Math.min(1, Math.max(0, voice.volume));
}

export const audio = new AudioSystem();

/**
 * Creates the context on the first user gesture when sound was left on last
 * time (it can't be started before one). Removes itself once it has run.
 */
export function unlockAudioOnFirstGesture(target: Window = window): () => void {
  const events = ['pointerdown', 'keydown', 'touchend'] as const;
  const onGesture = () => {
    audio.unlock();
    if (audio.contextCreated) remove();
  };
  const remove = () => {
    for (const event of events) target.removeEventListener(event, onGesture, true);
  };
  for (const event of events) target.addEventListener(event, onGesture, true);
  return remove;
}
