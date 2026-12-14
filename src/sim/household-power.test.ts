import { describe, expect, it } from 'vitest';
import {
  batteryBackup,
  changeoverSwitch,
  generator,
  heatingElement,
  inverter,
  lampHolder,
  mainsSupply,
  ROOM_TEMPERATURE,
  solarPanel,
  thermostat,
  timeSwitch,
} from '../model';
import { MAINS_SOURCE_RESISTANCE } from '../model/definitions/household';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation, type Sample } from './transient';

/**
 * ADR-0069: heat, thermostats, time switches, solar panels, inverters and
 * backup, on #192's Mains supply (Switch on off for a power cut) and #193's lamp holder.
 */

const mains = (settings = {}): Part => ({
  id: 'mains',
  definition: mainsSupply,
  pins: { L: 'L', N: '0', E: '0' },
  settings,
});
/** #193's lamp holder: its pins are L and N, its Setting `wattage`. */
const lamp = (live: string, neutral = '0', id = 'lamp', settings = {}): Part => ({
  id,
  definition: lampHolder,
  pins: { L: live, N: neutral },
  settings,
});
const digital = (s: Sample | undefined, id: string, key: string) => s?.digital?.[id]?.[key];
const temperatureOf = (s: Sample | undefined, id = 'heater') =>
  Number(digital(s, id, 'temperature'));
/** A part's own glow (the battery backup's charging lamp). */
const glowOf = (s: Sample | undefined, id: string) => Number(digital(s, id, 'glow'));

/**
 * How lit a lamp holder is: its mean power over the 0.1 s (five 50 Hz cycles)
 * up to `time` (by default the end), over its wattage.
 */
function litOf(samples: readonly Sample[], time = samples.at(-1)!.time, id = 'lamp', watts = 60) {
  const window = samples.filter((s) => s.time > time - 0.1 && s.time <= time + 1e-9);
  const power = window.reduce((sum, s) => {
    const filament = s.elements[`${id}/filament`]!;
    return sum + filament.current * filament.voltage;
  }, 0);
  return power / window.length / watts;
}

function run(parts: readonly Part[], seconds: number, sampleInterval = 0.002): Sample[] {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval });
  const samples = sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return samples;
}

/** RMS of an element's current over the last `seconds` of samples. */
function rmsCurrent(samples: readonly Sample[], element: string, seconds: number): number {
  const last = samples.at(-1)!.time;
  const window = samples.filter((s) => s.time > last - seconds);
  const sum = window.reduce((acc, s) => acc + s.elements[element]!.current ** 2, 0);
  return Math.sqrt(sum / window.length);
}

describe('#192 mains supply and #193 lamp, with heat (ADR-0069)', () => {
  it('[unit] a 60 W lamp on 230 V draws about 0.26 A RMS and glows fully', () => {
    const samples = run([mains(), lamp('L')], 0.5, 1e-4);
    expect(rmsCurrent(samples, 'lamp/filament', 0.2)).toBeCloseTo(60 / 230, 2);
    expect(litOf(samples)).toBeGreaterThan(0.9);
  });

  it('[unit] the same lamp on 120 V gets about a quarter of its power', () => {
    const samples = run([mains({ supply: '120V60Hz' }), lamp('L')], 0.5, 1e-4);
    expect(rmsCurrent(samples, 'lamp/filament', 0.2)).toBeCloseTo(120 / ((230 * 230) / 60), 2);
    expect(litOf(samples)).toBeCloseTo((120 / 230) ** 2, 1);
  });

  it('[unit] switched off, the mains lights nothing', () => {
    const samples = run([mains({ on: false }), lamp('L')], 0.3);
    expect(litOf(samples)).toBeLessThan(0.01);
  });
});

describe('heating element and thermostat (ADR-0069)', () => {
  const heater = (live: string, settings = {}): Part => ({
    id: 'heater',
    definition: heatingElement,
    pins: { live, neutral: '0' },
    settings,
  });
  const stat = (from: string, to: string, settings = {}): Part => ({
    id: 'stat',
    definition: thermostat,
    pins: { '1': from, '2': to },
    settings,
  });

  it('[unit] warms towards its maximum temperature and cools when switched off', () => {
    const settings = { power: 1000, maxTemperature: 100, warmUpTime: 2 };
    const on = run([mains(), heater('L', settings)], 2);
    // After one time constant: 63% of the way from room temperature to where it settles,
    // 80 °C above it at 1000 W, a little less behind the supply's own resistance.
    const r = (230 * 230) / 1000;
    const power = 1000 * (r / (r + MAINS_SOURCE_RESISTANCE)) ** 2;
    expect(temperatureOf(on.at(-1))).toBeCloseTo(
      ROOM_TEMPERATURE + (1 - Math.exp(-1)) * 80 * (power / 1000),
      1,
    );
    const off = run([mains({ on: false }), heater('L', settings)], 2);
    expect(temperatureOf(off.at(-1))).toBeCloseTo(ROOM_TEMPERATURE, 3);
  });

  it('[unit] a thermostat set to 37 °C keeps the element within a degree of it over a long Run', () => {
    const samples = run(
      [
        mains(),
        stat('L', 'H', { setTemperature: 37, differential: 1 }),
        heater('H', { power: 100, maxTemperature: 60, warmUpTime: 5 }),
      ],
      60,
      0.05,
    );
    const settled = samples.filter((s) => s.time >= 10);
    const temperatures = settled.map((s) => temperatureOf(s));
    expect(Math.max(...temperatures)).toBeLessThan(38);
    expect(Math.min(...temperatures)).toBeGreaterThan(36);
    // It really switches: the contacts open and close many times.
    const flips = settled.filter(
      (s, i) => i > 0 && digital(s, 'stat', 'closed') !== digital(settled[i - 1], 'stat', 'closed'),
    ).length;
    expect(flips).toBeGreaterThan(4);
  });

  it('[unit] a cut-out opens once at its temperature and stays open', () => {
    const samples = run(
      [mains(), stat('L', 'H', { setTemperature: 80, mode: 'cut-out' }), heater('H')],
      40,
      0.05,
    );
    const opened = samples.findIndex((s) => digital(s, 'stat', 'closed') === false);
    expect(opened).toBeGreaterThan(0);
    expect(samples.slice(opened).every((s) => digital(s, 'stat', 'closed') === false)).toBe(true);
    expect(temperatureOf(samples.at(-1))).toBeLessThan(80);
  });

  it('[unit] with no heating element, a cooling thermostat follows its temperature Stimulus', () => {
    const parts = (temperature: number): Part[] => [
      mains(),
      { ...stat('L', 'C', { setTemperature: 5, mode: 'cooling' }), stimuli: { temperature } },
      lamp('C'),
    ];
    expect(litOf(run(parts(8), 0.3))).toBeGreaterThan(0.9);
    expect(litOf(run(parts(2), 0.3))).toBeLessThan(0.01);
  });

  it('[unit] a time switch closes between its on and off times', () => {
    const samples = run(
      [
        mains(),
        {
          id: 'clock',
          definition: timeSwitch,
          pins: { '1': 'L', '2': 'T' },
          settings: { onTime: 1, offTime: 2 },
        },
        lamp('T'),
      ],
      3,
    );
    const at = (t: number) => samples.find((s) => Math.abs(s.time - t) < 1e-6);
    expect(digital(at(0.5), 'clock', 'closed')).toBe(false);
    expect(digital(at(1.5), 'clock', 'closed')).toBe(true);
    expect(litOf(samples, 1.5)).toBeGreaterThan(0.9);
    expect(digital(at(2.5), 'clock', 'closed')).toBe(false);
    expect(litOf(samples, 2.5)).toBeLessThan(0.01);
  });
});

describe('solar, inverter and battery backup (ADR-0069)', () => {
  const panel = (sunlight: number, settings = {}): Part => ({
    id: 'panel',
    definition: solarPanel,
    pins: { positive: 'P', negative: 'M' },
    settings,
    stimuli: { sunlight },
  });
  const inv = (plus: string, minus: string): Part => ({
    id: 'inverter',
    definition: inverter,
    pins: { dcPositive: plus, dcNegative: minus, live: 'AL', neutral: '0' },
  });

  it('[unit] a solar panel gives about 37 V open circuit in full sun, and nothing in the dark', () => {
    const open = (sun: number) => {
      const sim = new TransientSimulation(partsNetlist([panel(sun)], [], 'M'));
      sim.advance(0.01);
      return sim.values().nodeVoltages.P!;
    };
    expect(open(1000)).toBeGreaterThan(34);
    expect(open(1000)).toBeLessThan(40);
    expect(open(0)).toBeCloseTo(0, 3);
  });

  it('[unit] in sunshine a panel runs a lamp through the inverter; in the dark it cannot', () => {
    const sunny = run([panel(1000), inv('P', 'M'), lamp('AL')], 1, 0.005);
    expect(digital(sunny.at(-1), 'inverter', 'running')).toBe(true);
    expect(litOf(sunny)).toBeGreaterThan(0.9);
    const dark = run([panel(0), inv('P', 'M'), lamp('AL')], 1, 0.005);
    expect(digital(dark.at(-1), 'inverter', 'running')).toBe(false);
    expect(litOf(dark)).toBeLessThan(0.01);
  });

  it('[unit] the inverter draws the power it delivers from its battery side', () => {
    const backup: Part = {
      id: 'backup',
      definition: batteryBackup,
      pins: { live: 'L', neutral: '0', positive: 'B', negative: 'BM' },
    };
    const samples = run(
      [mains(), backup, inv('B', 'BM'), lamp('AL', '0', 'lamp', { wattage: 100 })],
      0.5,
      1e-4,
    );
    const window = samples.filter((s) => s.time > 0.3);
    const average = (f: (s: Sample) => number) =>
      window.reduce((a, s) => a + f(s), 0) / window.length;
    const lampPower = average(
      (s) => s.elements['lamp/filament']!.current * s.elements['lamp/filament']!.voltage,
    );
    const batteryPower = average(
      (s) => -s.elements['backup/battery']!.current * s.elements['backup/battery']!.voltage,
    );
    expect(lampPower).toBeCloseTo(100, -1);
    // 90% efficient, plus 10 W to run the inverter itself.
    expect(batteryPower).toBeCloseTo((lampPower + 10) / 0.9, -1);
  });

  it('[unit] with the mains supply switched off, the battery backup keeps a lamp lit through the inverter', () => {
    const parts = (on: boolean): Part[] => [
      mains({ on }),
      {
        id: 'backup',
        definition: batteryBackup,
        pins: { live: 'L', neutral: '0', positive: 'B', negative: 'BM' },
      },
      inv('B', 'BM'),
      lamp('AL'),
    ];
    const withMains = run(parts(true), 1, 0.005);
    const powerCut = run(parts(false), 1, 0.005);
    expect(litOf(withMains)).toBeGreaterThan(0.9);
    expect(litOf(powerCut)).toBeGreaterThan(0.9);
    // The charger's lamp shows whether there is mains.
    expect(glowOf(withMains.at(-1), 'backup')).toBeGreaterThan(0.9);
    expect(glowOf(powerCut.at(-1), 'backup')).toBeLessThan(0.01);
  });

  it('[unit] a changeover switch gives the house the mains or the generator, never both', () => {
    const parts = (position: string, running = true): Part[] => [
      mains({ on: false }),
      {
        id: 'gen',
        definition: generator,
        pins: { live: 'GL', neutral: 'GN' },
        settings: { running },
      },
      {
        id: 'changeover',
        definition: changeoverSwitch,
        pins: {
          mainsLive: 'L',
          mainsNeutral: '0',
          generatorLive: 'GL',
          generatorNeutral: 'GN',
          loadLive: 'HL',
          loadNeutral: 'HN',
        },
        settings: { position },
      },
      lamp('HL', 'HN'),
    ];
    expect(litOf(run(parts('mains'), 0.3))).toBeLessThan(0.01);
    expect(litOf(run(parts('generator'), 0.3))).toBeGreaterThan(0.9);
    expect(litOf(run(parts('off'), 0.3))).toBeLessThan(0.01);
    expect(litOf(run(parts('generator', false), 0.3))).toBeLessThan(0.01);
  });
});
