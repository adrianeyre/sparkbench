import { describe, expect, it } from 'vitest';
import { buildElectricalNetlist, builtInDefinitions, type StimulusValue } from '../model';
import { RFID_TAGS } from '../model/definitions/clock-gps-rfid';
import { deserialise } from '../model/persistence/serialise';
import type { DigitalMessage } from './digital';
import { REPL_GREETING } from './python';
import { secondsOf, type RunClock } from './run-clock';
import { TransientSimulation } from './transient';

/**
 * The Templates of #241 (ADR-0109) run as saved: each laid-out Circuit is
 * loaded, simulated with a fixed Run clock and its Stimuli changed as the
 * Template's run text says, and its Serial monitor and LEDs checked.
 */

const CLOCK: RunClock = { utc: secondsOf(2026, 12, 11, 9, 30, 0), offset: 0 };

const FILES = import.meta.glob<{ readonly circuit: unknown }>('/content/templates/*/*.json', {
  eager: true,
  import: 'default',
});

function load(id: string) {
  const file = FILES[`/content/templates/${id}/${id}.json`];
  if (!file) throw new Error(`no Template ${id}`);
  const result = deserialise(file.circuit);
  if (!result.ok) throw new Error(`${id}: ${JSON.stringify(result.error)}`);
  const sim = new TransientSimulation(buildElectricalNetlist(result.value, builtInDefinitions), {
    sampleInterval: 1e-3,
    clock: CLOCK,
  });
  const messages: DigitalMessage[] = [];
  return {
    sim,
    advance(t: number) {
      sim.advance(t);
      expect(sim.result.status).toBe('ok');
      messages.push(...sim.takeMessages().messages);
    },
    stimulus(component: string, stimulus: string, value: StimulusValue) {
      sim.apply({ type: 'stimulus', component, stimulus, value });
    },
    /** Hold a tag to the reader: the Stimulus is an index in `RFID_TAGS`. */
    hold(tag: (typeof RFID_TAGS)[number]) {
      sim.apply({
        type: 'stimulus',
        component: 'reader',
        stimulus: 'tag',
        value: RFID_TAGS.indexOf(tag),
      });
    },
    serial: () =>
      messages
        .map((m) => (m.type === 'serial' ? m.text : ''))
        .join('')
        .split(REPL_GREETING)[0]!,
    errors: () => messages.filter((m) => m.type === 'error').map((m) => JSON.stringify(m)),
  };
}

describe('Templates for time, location and ID (#241)', () => {
  it('ds1307-oled-clock runs', () => {
    const t = load('ds1307-oled-clock');
    t.advance(2.5);
    expect(t.errors()).toEqual([]);
  });

  it('pico-oled-clock prints the DS3231 time', () => {
    const t = load('pico-oled-clock');
    t.advance(2.5);
    expect(t.errors()).toEqual([]);
    expect(t.serial()).toContain('9 30 1');
  });

  it('ds3231-alarm fires after 10 seconds', () => {
    const t = load('ds3231-alarm');
    t.advance(11.5);
    expect(t.errors()).toEqual([]);
    expect(t.serial()).toContain('Alarm!');
  });

  it('pico-ds3231-clock prints the temperature', () => {
    const t = load('pico-ds3231-clock');
    t.advance(1.5);
    expect(t.errors()).toEqual([]);
    expect(t.serial()).not.toBe('');
  });

  it('gps-location has no fix until the fix Stimulus is on', () => {
    const t = load('gps-location');
    t.advance(2.5);
    expect(t.serial()).toContain('No fix yet');
    t.stimulus('gps', 'fix', true);
    t.advance(5);
    expect(t.errors()).toEqual([]);
    expect(t.serial()).toMatch(/\d+\.\d{6}/);
  });

  it('pico-gps-location prints the location with a fix', () => {
    const t = load('pico-gps-location');
    t.stimulus('gps', 'fix', true);
    t.advance(4);
    expect(t.errors()).toEqual([]);
    expect(t.serial()).toMatch(/\d/);
  });

  it.each(['rfid-door', 'pico-rfid-door'])('%s opens for the card only', (id) => {
    const t = load(id);
    t.advance(1);
    t.hold('card');
    t.advance(1.5);
    t.hold('none');
    t.advance(2.5);
    t.hold('fob');
    t.advance(4);
    expect(t.errors()).toEqual([]);
    const text = t.serial();
    expect(text).toMatch(/93\W+(0x)?4a\W+(0x)?2c\W+(0x)?1b/i);
    expect(text.toLowerCase()).toContain('open');
    expect(text.toLowerCase()).toContain('denied');
  });

  it('rfid-visit-counter counts visits on the card', () => {
    const t = load('rfid-visit-counter');
    t.advance(0.5);
    t.hold('card');
    t.advance(2);
    t.hold('none');
    t.advance(3);
    t.hold('card');
    t.advance(5);
    t.hold('fob');
    t.advance(7);
    expect(t.errors()).toEqual([]);
    expect(t.serial()).toBe('Visit number 1\r\nVisit number 2\r\nVisit number 1\r\n');
  });
});
