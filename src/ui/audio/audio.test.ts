import { describe, expect, it, vi } from 'vitest';
import { AudioSystem } from './audio.svelte';

/** A stand-in AudioContext that records what was played. */
function fakeContext() {
  const oscillators: { frequency: number; stopped: boolean }[] = [];
  const context = {
    state: 'suspended',
    sampleRate: 8000,
    currentTime: 0,
    destination: {},
    resume: vi.fn(async () => {
      context.state = 'running';
    }),
    suspend: vi.fn(async () => {
      context.state = 'suspended';
    }),
    createGain: () => ({ gain: { value: 1 }, connect: (n: unknown) => n, disconnect() {} }),
    createOscillator: () => {
      const record = { frequency: 0, stopped: false };
      oscillators.push(record);
      const osc = {
        type: 'sine',
        frequency: {
          set value(v: number) {
            record.frequency = v;
          },
          setValueAtTime: (v: number) => (record.frequency = v),
        },
        connect: (n: unknown) => n,
        disconnect() {},
        start() {},
        stop: () => (record.stopped = true),
      };
      return osc;
    },
    createBuffer: (_c: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    }),
    createBufferSource: () => ({ buffer: null, connect: (n: unknown) => n, start() {} }),
  };
  return { context: context as unknown as AudioContext, oscillators };
}

describe('audio system (#76)', () => {
  it('[unit] is muted by default and creates no AudioContext before user interaction', () => {
    const factory = vi.fn(() => fakeContext().context);
    const audio = new AudioSystem(factory);
    expect(audio.muted).toBe(true);
    // A buzzer sounding and a relay clicking before any gesture: still nothing created.
    audio.setTones(new Map([['b1', 2300]]));
    audio.click();
    audio.unlock();
    expect(factory).not.toHaveBeenCalled();
    expect(audio.contextCreated).toBe(false);
    expect(audio.activeTones()).toEqual({});
  });

  it('turning sound on (a user gesture) creates one shared context and plays the wanted tones', () => {
    const fake = fakeContext();
    const factory = vi.fn(() => fake.context);
    const audio = new AudioSystem(factory);
    audio.setTones(new Map([['b1', 2300]]));
    audio.setMuted(false);
    expect(factory).toHaveBeenCalledTimes(1);
    expect(audio.activeTones()).toEqual({ b1: 2300 });
    audio.setTones(new Map([['b1', 440]]));
    expect(audio.activeTones()).toEqual({ b1: 440 });
    expect(fake.oscillators).toHaveLength(1);
    audio.setMuted(true);
    audio.setMuted(false);
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('muting stops every tone at once', () => {
    const fake = fakeContext();
    const audio = new AudioSystem(() => fake.context);
    audio.setMuted(false);
    audio.setTones(
      new Map([
        ['b1', 2300],
        ['b2', 880],
      ]),
    );
    expect(Object.keys(audio.activeTones())).toHaveLength(2);
    audio.setMuted(true);
    expect(audio.activeTones()).toEqual({});
    expect(fake.oscillators.every((o) => o.stopped)).toBe(true);
  });

  it('clicks only while sound is on', () => {
    const audio = new AudioSystem(() => fakeContext().context);
    audio.click();
    expect(audio.clicks).toBe(0);
    audio.setMuted(false);
    audio.click();
    expect(audio.clicks).toBe(1);
  });

  it('plays I2S samples (#270) only once sound is on, through the same one context', () => {
    const fake = fakeContext();
    const factory = vi.fn(() => fake.context);
    const audio = new AudioSystem(factory);
    audio.playSamples('amp', [0, 0.5, -0.5], 16_000);
    expect(audio.pcmBlocks).toBe(0);
    expect(factory).not.toHaveBeenCalled();
    audio.setMuted(false);
    audio.playSamples('amp', [0, 0.5, -0.5], 16_000);
    audio.playSamples('amp', [0.1], 16_000);
    expect(audio.pcmBlocks).toBe(2);
    expect(factory).toHaveBeenCalledTimes(1);
    audio.setMuted(true);
    audio.playSamples('amp', [0.1], 16_000);
    expect(audio.pcmBlocks).toBe(2);
  });

  it('drops I2S audio that would start too far ahead of real time', () => {
    const audio = new AudioSystem(() => fakeContext().context);
    audio.setMuted(false);
    // Each block is a second long: the second would start a second ahead.
    const second = new Array<number>(8000).fill(0);
    audio.playSamples('amp', second, 8000);
    audio.playSamples('amp', second, 8000);
    expect(audio.pcmBlocks).toBe(1);
  });
});
