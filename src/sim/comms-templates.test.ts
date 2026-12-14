import { describe, expect, it } from 'vitest';
import type { Circuit } from '../model';
import { parseSavedCircuit } from '../model/persistence/serialise';
import { runCircuit } from './testing/run-circuit';

/**
 * The radio and sound modules' Templates (#223, #245, #247) run and do what
 * their text says, in C and in Python: the button lights the other board's
 * LED over the radio, the phone's text turns the lamp on, and the doorbell
 * plays its track.
 */

const FILES = import.meta.glob<{ circuit: unknown }>('/content/templates/*/*.json', {
  import: 'default',
  eager: true,
});

function template(id: string): Circuit {
  const file = FILES[`/content/templates/${id}/${id}.json`];
  if (!file) throw new Error(`no Template ${id}`);
  const parsed = parseSavedCircuit(JSON.stringify(file.circuit));
  if (!parsed.ok) throw new Error(`${id}: ${JSON.stringify(parsed)}`);
  return parsed.value;
}

const ledCurrent = (run: ReturnType<typeof runCircuit>, led: string) =>
  Math.abs(run.samples.at(-1)?.elements[`${led}/d`]?.current ?? 0);

describe('radio and sound Templates', () => {
  it.each(['nrf24-radio-link', 'pico-nrf24-radio-link'])(
    "%s: the sender's button lights the receiver's LED",
    (id) => {
      const run = runCircuit(template(id));
      run.until(0.6);
      expect(ledCurrent(run, 'led')).toBeLessThan(1e-4);
      run.stimulus('button', 'pressed', true);
      run.until(1.2);
      expect(ledCurrent(run, 'led')).toBeGreaterThan(1e-3);
      expect(run.faults()).toEqual([]);
      const radio = run.run.takeMessages().messages.filter((m) => m.type === 'radio');
      expect(radio.some((m) => m.type === 'radio' && m.to.length === 1)).toBe(true);
    },
  );

  it.each(['hc05-phone-lamp', 'pico-hc05-phone-lamp'])(
    '%s: "1" from the pretend phone lights the lamp',
    (id) => {
      const run = runCircuit(template(id));
      run.until(1.5);
      expect(ledCurrent(run, 'lamp')).toBeLessThan(1e-4);
      run.run.serialInput('bluetooth', '1');
      run.until(2);
      expect(ledCurrent(run, 'lamp')).toBeGreaterThan(1e-3);
      expect(run.faults()).toEqual([]);
    },
  );

  it.each([
    ['dfplayer-doorbell', 6],
    ['pico-dfplayer-doorbell', 7],
  ] as const)('%s: the button plays track %i', (id, track) => {
    const run = runCircuit(template(id));
    run.until(2);
    run.stimulus('button', 'pressed', true);
    run.until(2.3);
    run.stimulus('button', 'pressed', false);
    run.until(2.6);
    expect(run.samples.at(-1)?.digital?.player).toMatchObject({ playing: true, track });
    expect(run.faults()).toEqual([]);
  });
});
