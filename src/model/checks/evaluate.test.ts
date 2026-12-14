import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import { builtInDefinitions as definitions } from '../definitions';
import {
  breadboardAt,
  circuit,
  hole,
  ledCircuit,
  onBench,
  onBoard,
  pin,
  stripboardAt,
  wire,
} from '../testing/builders';
import { checkNeedsRun, checkReasons, evaluateCheck, liveMeasurement } from './evaluate';
import { checkSchema } from './schema';
import type { Check, MeasurementSample, RobotContact } from './types';

/** "An LED in series with a ≥ 100 Ω resistor between + and −" (ADR-0017). */
const ledSeries: Check = {
  type: 'all',
  checks: [
    { type: 'exists', reason: 'needs-led', part: { kind: 'led' } },
    {
      type: 'exists',
      reason: 'resistor-too-small',
      part: { kind: 'resistor', settings: { resistance: { min: 100 } } },
    },
    { type: 'noShort', reason: 'short-circuit' },
    {
      type: 'series',
      reason: 'not-in-series',
      parts: [{ kind: 'led' }, { kind: 'resistor', settings: { resistance: { min: 100 } } }],
    },
  ],
};

const evaluate = (check: Check, c: ReturnType<typeof circuit>, samples?: MeasurementSample[]) =>
  evaluateCheck(check, { circuit: c, definitions, ...(samples && { samples }) });

describe('topology checks (#47)', () => {
  it('passes an LED + 220 Ω in series across a battery whichever Holes they use (three layouts)', () => {
    const layouts = [
      // 1. Resistor on the + side, flying leads to the top rails.
      ledCircuit(220),
      // 2. Battery plugged into the bottom rails, LED first then the resistor, other bank.
      circuit({
        boards: [breadboardAt()],
        components: [
          onBoard('b', 'battery', { positive: 'bp1', negative: 'bn1' }),
          onBoard('led', 'led', { anode: 'f20', cathode: 'f21' }),
          onBoard('r', 'resistor', { '1': 'g21', '2': 'g25' }, { resistance: 220 }),
        ],
        wires: [wire('w1', hole('bp5'), hole('j20')), wire('w2', hole('j25'), hole('bn9'))],
      }),
      // 3. No Board strips at all: everything joined by Wires on the Bench.
      circuit({
        components: [
          onBench('bat', 'battery'),
          onBench('r', 'resistor', { resistance: 220 }),
          onBench('led', 'led'),
        ],
        wires: [
          wire('w1', pin('bat', 'positive'), pin('r', '2')),
          wire('w2', pin('r', '1'), pin('led', 'anode')),
          wire('w3', pin('led', 'cathode'), pin('bat', 'negative')),
        ],
      }),
    ];
    for (const layout of layouts) expect(evaluate(ledSeries, layout)).toEqual({ pass: true });
  });

  it('fails when a Wire bypasses the resistor, naming the series predicate', () => {
    const c = ledCircuit(220);
    const bypassed = { ...c, wires: [...c.wires, wire('bypass', hole('e5'), hole('e10'))] };
    expect(evaluate(ledSeries, bypassed)).toEqual({
      pass: false,
      reason: 'not-in-series',
      predicate: 'series',
    });
  });

  it('fails a 47 Ω resistor on the ≥ 100 Ω Setting constraint', () => {
    expect(evaluate(ledSeries, ledCircuit(47))).toMatchObject({
      pass: false,
      reason: 'resistor-too-small',
      predicate: 'exists',
    });
  });

  it('fails an LED fitted the wrong way round', () => {
    const c = ledCircuit(220);
    const reversed = {
      ...c,
      components: c.components.map((x) =>
        x.id === 'led' ? onBoard('led', 'led', { anode: 'b11', cathode: 'b10' }) : x,
      ),
    };
    expect(evaluate(ledSeries, reversed)).toMatchObject({ pass: false, predicate: 'series' });
  });

  it('reports a short between the supply Nets', () => {
    const c = ledCircuit(220);
    const shorted = { ...c, wires: [...c.wires, wire('short', hole('tp30'), hole('tn30'))] };
    expect(evaluate(ledSeries, shorted)).toMatchObject({ reason: 'short-circuit' });
  });

  it('sameNet, parallel, any and not', () => {
    const c = ledCircuit(220);
    const anodeOnResistor: Check = {
      type: 'sameNet',
      reason: 'anode',
      a: { part: { kind: 'led' }, pin: 'anode' },
      b: { part: { kind: 'resistor' }, pin: '2' },
    };
    expect(evaluate(anodeOnResistor, c).pass).toBe(true);
    const cathodeToMinus: Check = {
      type: 'sameNet',
      reason: 'cathode',
      a: { part: { kind: 'led' }, pin: 'cathode' },
      b: { supply: '-' },
    };
    expect(evaluate(cathodeToMinus, c).pass).toBe(true);
    expect(evaluate({ type: 'not', reason: 'not', check: cathodeToMinus }, c)).toMatchObject({
      pass: false,
      reason: 'not',
      predicate: 'not',
    });
    expect(
      evaluate({ type: 'any', reason: 'none', checks: [anodeOnResistor, cathodeToMinus] }, c).pass,
    ).toBe(true);

    const twoResistors = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('r1', 'resistor', { '1': 'a1', '2': 'a5' }),
        onBoard('r2', 'resistor', { '1': 'b1', '2': 'b5' }),
      ],
    });
    const parallel: Check = {
      type: 'parallel',
      reason: 'parallel',
      parts: [{ kind: 'resistor' }, { kind: 'resistor' }],
    };
    expect(evaluate(parallel, twoResistors).pass).toBe(true);
    const apart = {
      ...twoResistors,
      components: [
        twoResistors.components[0]!,
        onBoard('r2', 'resistor', { '1': 'b1', '2': 'b6' }),
      ],
    };
    expect(evaluate(parallel, apart).pass).toBe(false);
  });

  it('is pure: the same Circuit and samples give identical results', () => {
    const c = ledCircuit(47);
    expect(evaluate(ledSeries, c)).toEqual(evaluate(ledSeries, c));
    expect(evaluate(ledSeries, c)).not.toBe(evaluate(ledSeries, c));
  });
});

describe('the Board a part sits on (#268)', () => {
  it('matches only Components on a Board of the named kind', () => {
    const c = circuit({
      boards: [breadboardAt(), stripboardAt()],
      components: [
        onBoard('r1', 'resistor', { '1': 'a1', '2': 'a5' }),
        onBoard('r2', 'resistor', { '1': 'b2', '2': 'b6' }, {}, 'sb'),
        onBench('r3', 'resistor'),
      ],
    });
    const on = (board: string) =>
      evaluate({ type: 'exists', reason: 'needs-part', part: { kind: 'resistor', board } }, c);
    expect(on('stripboard').pass).toBe(true);
    expect(on('breadboard').pass).toBe(true);
    expect(on('perfboard').pass).toBe(false);
    expect(
      v.safeParse(checkSchema, {
        type: 'exists',
        reason: 'x',
        part: { kind: 'led', board: 'stripboard' },
      }).success,
    ).toBe(true);
  });
});

describe('measurement checks (#47)', () => {
  const ledCurrent: Check = {
    type: 'measure',
    quantity: 'current',
    part: { kind: 'led' },
    band: { min: 0.005, max: 0.02 },
    reason: 'led-current',
    tooHigh: 'too-bright',
    tooLow: 'too-dim',
  };

  const sampleWith = (time: number, current: number): MeasurementSample => ({
    time,
    nodeVoltages: {},
    elements: { 'led/d': { voltage: 1.9, current } },
  });

  it('needs a Run: with no samples it fails with needsRun', () => {
    expect(evaluate(ledCurrent, ledCircuit(470))).toMatchObject({
      pass: false,
      needsRun: true,
      reason: 'led-current',
    });
    expect(checkNeedsRun(ledCurrent)).toBe(true);
    expect(checkNeedsRun(ledSeries)).toBe(false);
  });

  it('maps out-of-band readings to the too-low and too-high reasons', () => {
    const c = ledCircuit(470);
    expect(evaluate(ledCurrent, c, [sampleWith(0.1, 0.015)])).toEqual({ pass: true });
    expect(evaluate(ledCurrent, c, [sampleWith(0.1, 0.03)])).toMatchObject({
      reason: 'too-bright',
      measured: 0.03,
    });
    expect(evaluate(ledCurrent, c, [sampleWith(0.1, 0.001)])).toMatchObject({ reason: 'too-dim' });
  });

  it('settle ignores early samples; window needs every sample in the band', () => {
    const c = ledCircuit(470);
    const samples = [sampleWith(0.01, 0.05), sampleWith(0.2, 0.01), sampleWith(0.3, 0.01)];
    expect(evaluate({ ...ledCurrent, window: 0.5 }, c, samples).pass).toBe(false);
    // The Run has lasted only 0.2 s after settling: not yet the whole window.
    expect(evaluate({ ...ledCurrent, window: 0.5, settle: 0.1 }, c, samples).pass).toBe(false);
    const longer = [...samples, sampleWith(0.6, 0.01)];
    expect(evaluate({ ...ledCurrent, window: 0.5, settle: 0.1 }, c, longer).pass).toBe(true);
    expect(evaluate({ ...ledCurrent, settle: 1 }, c, samples)).toMatchObject({ needsRun: true });
  });

  it('lists every reason code a check can report', () => {
    expect(checkReasons(ledSeries)).toEqual([
      'needs-led',
      'resistor-too-small',
      'short-circuit',
      'not-in-series',
    ]);
    expect(checkReasons(ledCurrent)).toEqual(['led-current', 'too-dim', 'too-bright']);
  });
});

describe('check schema (#47)', () => {
  it('accepts the checks above', () => {
    expect(v.safeParse(checkSchema, ledSeries).success).toBe(true);
  });

  it('has no exact-equality operator: only bands for measurements', () => {
    const exact = {
      type: 'measure',
      quantity: 'current',
      part: { kind: 'led' },
      equals: 0.01,
      reason: 'x',
    };
    expect(v.safeParse(checkSchema, exact).success).toBe(false);
    const emptyBand = { ...exact, equals: undefined, band: {} };
    expect(v.safeParse(checkSchema, emptyBand).success).toBe(false);
  });

  it('rejects prose in a reason code', () => {
    const prose = { type: 'noShort', reason: 'The battery is shorted!' };
    expect(v.safeParse(checkSchema, prose).success).toBe(false);
  });
});

describe('damage during a Run (#49 Mission 3)', () => {
  const burnt: Check = { type: 'damaged', reason: 'not-burnt-yet', part: { kind: 'led' } };
  const sample: MeasurementSample = { time: 0.01, nodeVoltages: {}, elements: {} };
  const c = ledCircuit(470);
  const led = c.components.find((x) => x.definitionId === 'led')!.id;
  const withDamage = (damaged: string[], samples: MeasurementSample[] = [sample]) =>
    evaluateCheck(burnt, { circuit: c, definitions, samples, damaged: new Set(damaged) });

  it('passes once a matching Component is damaged in this Run', () => {
    expect(withDamage([led])).toEqual({ pass: true });
  });

  it('needs a Run before there can be any damage, and fails without it during one', () => {
    expect(withDamage([], [])).toMatchObject({ pass: false, needsRun: true });
    expect(withDamage([])).toEqual({
      pass: false,
      reason: 'not-burnt-yet',
      predicate: 'damaged',
    });
    expect(checkNeedsRun(burnt)).toBe(true);
  });

  it('"not damaged" passes after Reset clears the damage, and reports only its own reason', () => {
    const cleared: Check = { type: 'not', reason: 'still-damaged', check: burnt };
    expect(
      evaluateCheck(cleared, {
        circuit: c,
        definitions,
        samples: [sample],
        damaged: new Set([led]),
      }),
    ).toMatchObject({ pass: false, reason: 'still-damaged' });
    expect(evaluateCheck(cleared, { circuit: c, definitions })).toEqual({ pass: true });
    expect(checkReasons(cleared)).toEqual(['still-damaged']);
  });

  it('is in the schema', () => {
    expect(v.safeParse(checkSchema, burnt).success).toBe(true);
  });
});

describe('time-to-reach checks and the live measurement (#55)', () => {
  /** "The LED's voltage reaches 1.5 V between 1.8 s and 2.2 s into the Run." */
  const reach: Check = {
    type: 'timeToReach',
    quantity: 'voltage',
    part: { kind: 'led' },
    threshold: 1.5,
    band: { min: 1.8, max: 2.2 },
    reason: 'not-reached',
    tooLow: 'too-soon',
    tooHigh: 'too-late',
  };
  const at = (time: number, voltage: number): MeasurementSample => ({
    time,
    nodeVoltages: {},
    elements: { 'led/d': { voltage, current: 0 } },
  });
  const c = ledCircuit(470);
  const context = (samples: MeasurementSample[]) => ({ circuit: c, definitions, samples });

  it('interpolates the crossing time and passes inside the band', () => {
    // 1.0 V at 1.9 s, 2.0 V at 2.1 s: crosses 1.5 V at 2.0 s.
    expect(evaluate(reach, c, [at(0, 0), at(1.9, 1), at(2.1, 2)])).toEqual({ pass: true });
    expect(liveMeasurement(reach, context([at(0, 0), at(1.9, 1), at(2.1, 2)]))).toMatchObject({
      quantity: 'time',
      inBand: true,
    });
    expect(liveMeasurement(reach, context([at(0, 0), at(1.9, 1), at(2.1, 2)]))!.value).toBeCloseTo(
      2,
      6,
    );
  });

  it('too soon, too late, and needs more Run while the band is still open', () => {
    expect(evaluate(reach, c, [at(0, 0), at(0.5, 2)])).toMatchObject({ reason: 'too-soon' });
    expect(evaluate(reach, c, [at(0, 0), at(1, 0.5)])).toMatchObject({
      reason: 'not-reached',
      needsRun: true,
    });
    expect(evaluate(reach, c, [at(0, 0), at(2.5, 1)])).toMatchObject({ reason: 'too-late' });
    expect(evaluate(reach, c, [at(0, 0), at(2.4, 1), at(3, 2)])).toMatchObject({
      reason: 'too-late',
    });
    expect(checkNeedsRun(reach)).toBe(true);
    expect(checkReasons(reach).sort()).toEqual(['not-reached', 'too-late', 'too-soon']);
  });

  it('before reaching, the live measurement shows the level against the threshold', () => {
    expect(liveMeasurement(reach, context([at(0, 0), at(1, 0.5)]))).toMatchObject({
      value: null,
      inBand: false,
      level: { value: 0.5, threshold: 1.5 },
    });
  });

  it('a measure check shows its latest settled value against the band', () => {
    const current: Check = {
      type: 'measure',
      quantity: 'current',
      part: { kind: 'led' },
      band: { min: 0.005, max: 0.02 },
      settle: 0.1,
      reason: 'led-current',
    };
    const sample = (time: number, value: number): MeasurementSample => ({
      time,
      nodeVoltages: {},
      elements: { 'led/d': { voltage: 1.9, current: value } },
    });
    expect(liveMeasurement(current, context([sample(0.05, 0.01)]))).toMatchObject({
      value: null,
    });
    expect(liveMeasurement(current, context([sample(0.2, 0.03)]))).toMatchObject({
      quantity: 'current',
      value: 0.03,
      inBand: false,
    });
    expect(liveMeasurement({ type: 'noShort', reason: 'short' }, context([]))).toBeNull();
  });

  it('the schema accepts a time-to-reach check with a band', () => {
    expect(v.safeParse(checkSchema, reach).success).toBe(true);
    expect(v.safeParse(checkSchema, { ...reach, band: {} }).success).toBe(false);
  });
});

describe('Arena checks (#211, ADR-0078)', () => {
  const goal = {
    id: 'goal-1',
    position: { x: 0, y: 0, z: -1 },
    size: { x: 0.4, z: 0.4 },
    rotation: 0,
  };
  const inArena = circuit({
    arena: {
      floor: { grip: 'wood', size: { x: 3, z: 3 } },
      obstacles: [],
      start: { x: 0, z: 0, heading: 0 },
      goals: [goal],
    },
  });
  /** A robot driving forward (−z) at 0.5 m/s, turning `turn` degrees a second and its head sweeping. */
  const drive = (seconds: number, turn = 0, head = 0): MeasurementSample[] =>
    Array.from({ length: Math.round(seconds * 10) + 1 }, (_, i) => {
      const time = i / 10;
      return {
        time,
        nodeVoltages: {},
        elements: {},
        robots: {
          robot: {
            position: { x: 0, y: 0, z: -0.5 * time },
            heading: (turn * time) % 360,
            headAngle: 90 + head * Math.sin(time * 3),
          },
        },
      };
    });
  const bench = drive(3).map(({ robots: _robots, ...s }) => s);
  const reach: Check = { type: 'reachGoal', reason: 'not-there', within: 4 };
  const ctx = (samples: MeasurementSample[], collisions = [] as const) =>
    evaluateCheck(reach, { circuit: inArena, definitions, samples, collisions });

  it('reachGoal: keeps running until the robot is on the zone, then passes; misses after `within`', () => {
    expect(ctx([])).toMatchObject({ pass: false, needsRun: true });
    // A Bench Run has no robot poses: it still needs an Arena Run.
    expect(ctx(bench)).toMatchObject({ pass: false, needsRun: true });
    expect(ctx(drive(1))).toMatchObject({ pass: false, needsRun: true });
    expect(ctx(drive(2))).toEqual({ pass: true });
    // Driving past it still counts: it got there.
    expect(ctx(drive(3.5))).toEqual({ pass: true });
    // Spinning on the spot never gets there: after 4 s it fails with its reason.
    const spin = drive(5).map((s) => ({
      ...s,
      robots: { robot: { ...s.robots!.robot!, position: { x: 0, y: 0, z: 0 } } },
    }));
    expect(ctx(spin)).toEqual({ pass: false, reason: 'not-there', predicate: 'reachGoal' });
    // A named zone that isn't there can never be reached.
    const other: Check = { type: 'reachGoal', reason: 'not-there', goal: 'goal-9' };
    expect(evaluateCheck(other, { circuit: inArena, definitions, samples: drive(3) }).pass).toBe(
      false,
    );
  });

  it('noCollision: fails on any contact, and with a duration waits for the Run to last that long', () => {
    const check: Check = { type: 'noCollision', reason: 'bumped', duration: 2 };
    const run = (samples: MeasurementSample[], collisions: readonly RobotContact[] = []) =>
      evaluateCheck(check, { circuit: inArena, definitions, samples, collisions });
    expect(run([])).toMatchObject({ needsRun: true });
    expect(run(drive(1))).toMatchObject({ pass: false, needsRun: true });
    expect(run(drive(2))).toEqual({ pass: true });
    const hit: RobotContact = {
      time: 1.5,
      robot: 'robot',
      part: 'body',
      obstacle: 'box-1',
      started: true,
    };
    expect(run(drive(2), [hit])).toEqual({
      pass: false,
      reason: 'bumped',
      predicate: 'noCollision',
    });
  });

  it('robotMotion: turn, drift and head sweep within bands', () => {
    const motion = (
      quantity: 'turn' | 'drift' | 'headSweep',
      band: { min?: number; max?: number },
      samples: MeasurementSample[],
    ) =>
      evaluateCheck(
        { type: 'robotMotion', reason: 'motion', quantity, band, tooHigh: 'too-much', within: 5 },
        { circuit: inArena, definitions, samples },
      );
    // 120°/s for 3.5 s is 420°, across the ±180° wrap.
    expect(motion('turn', { min: 360 }, drive(3.5, 120))).toEqual({ pass: true });
    expect(motion('turn', { min: 360 }, drive(2, 120))).toMatchObject({
      needsRun: true,
      measured: 240,
    });
    expect(motion('turn', { min: 360 }, drive(6, 10))).toMatchObject({
      reason: 'motion',
      measured: 60,
    });
    expect(motion('drift', { max: 0.5 }, drive(0.5))).toEqual({ pass: true });
    expect(motion('drift', { max: 0.5 }, drive(2))).toMatchObject({
      reason: 'too-much',
      measured: 1,
    });
    expect(motion('headSweep', { min: 60 }, drive(2, 0, 40))).toEqual({ pass: true });
    expect(motion('headSweep', { min: 60 }, drive(2))).toMatchObject({
      needsRun: true,
      measured: 0,
    });
  });

  it('every Arena check needs a Run, reports its reasons and parses', () => {
    const checks: Check[] = [
      reach,
      { type: 'noCollision', reason: 'bumped' },
      {
        type: 'robotMotion',
        reason: 'spin',
        quantity: 'turn',
        band: { min: 360 },
        tooHigh: 'dizzy',
      },
    ];
    for (const check of checks) {
      expect(checkNeedsRun(check)).toBe(true);
      expect(v.safeParse(checkSchema, check).success).toBe(true);
    }
    expect(checkReasons(checks[2]!)).toEqual(['spin', 'dizzy']);
    expect(v.safeParse(checkSchema, { ...checks[2]!, quantity: 'speed' }).success).toBe(false);
    expect(
      v.safeParse(checkSchema, { type: 'reachGoal', reason: 'x', goal: 'Goal One' }).success,
    ).toBe(false);
  });
});

describe('line following checks (#236, ADR-0090)', () => {
  /** 19 mm black tape along z at x = 0, on a light floor. */
  const onTape = circuit({
    arena: {
      floor: { grip: 'wood', size: { x: 4, z: 4 } },
      obstacles: [],
      start: { x: 0, z: 0, heading: 0 },
      markings: [
        {
          id: 'line-1',
          kind: 'straight',
          colour: 'black',
          width: 0.019,
          from: { x: 0, z: 1 },
          to: { x: 0, z: -2 },
        },
      ],
    },
  });
  /** A robot driving forward (−z) at 0.5 m/s, `drift(t)` metres to the side. */
  const drive = (seconds: number, drift = (_t: number) => 0, heading = 0): MeasurementSample[] =>
    Array.from({ length: Math.round(seconds * 10) + 1 }, (_, i) => {
      const time = i / 10;
      return {
        time,
        nodeVoltages: {},
        elements: {},
        robots: {
          robot: { position: { x: drift(time), y: 0, z: -0.5 * time }, heading },
        },
      };
    });
  const onLine = (check: Check, samples: MeasurementSample[]) =>
    evaluateCheck(check, { circuit: onTape, definitions, samples });

  it('onLine: passes while the sensor mount is over the tape, fails once it strays', () => {
    const check: Check = { type: 'onLine', reason: 'lost-the-line', duration: 2 };
    expect(onLine(check, [])).toMatchObject({ pass: false, needsRun: true });
    expect(onLine(check, drive(1))).toMatchObject({ pass: false, needsRun: true });
    expect(onLine(check, drive(2))).toEqual({ pass: true });
    // 5 cm to the side after 1 s: about 4 cm off the tape's edge.
    const strayed = onLine(
      check,
      drive(2, (t) => (t > 1 ? 0.05 : 0)),
    );
    expect(strayed).toMatchObject({ pass: false, reason: 'lost-the-line', predicate: 'onLine' });
    expect(strayed.pass === false && strayed.measured).toBeCloseTo(0.0405, 3);
    // Within the tolerance is still on the line.
    expect(
      onLine(
        { ...check, tolerance: 0.05 },
        drive(2, (t) => (t > 1 ? 0.05 : 0)),
      ),
    ).toEqual({
      pass: true,
    });
    // Facing across the line, the mount is 72 mm to the side of it…
    expect(
      onLine(
        check,
        drive(2, () => 0, 90),
      ).pass,
    ).toBe(false);
    // …but a grace period lets a robot that starts off the line find it.
    const finds = drive(2, (t) => (t < 0.5 ? 0.1 : 0));
    expect(onLine(check, finds).pass).toBe(false);
    expect(onLine({ ...check, grace: 0.5 }, finds)).toEqual({ pass: true });
    // An arena with no line to follow can't be on it.
    expect(
      evaluateCheck(check, { circuit: circuit({}), definitions, samples: drive(2) }).pass,
    ).toBe(false);
  });

  /** A robot circling left (anticlockwise from above) round a 0.5 m radius, a lap every 8 s. */
  const circle = (seconds: number, lap = 8): MeasurementSample[] =>
    Array.from({ length: Math.round(seconds * 10) + 1 }, (_, i) => {
      const time = i / 10;
      const turn = (2 * Math.PI * time) / lap;
      return {
        time,
        nodeVoltages: {},
        elements: {},
        robots: {
          robot: {
            position: { x: -0.5 + 0.5 * Math.cos(turn), y: 0, z: -0.5 * Math.sin(turn) },
            heading: ((turn * 180) / Math.PI) % 360,
          },
        },
      };
    });

  it('lapTime: measures the first time the robot comes back round to its start', () => {
    const lap = (band: { min?: number; max?: number }, samples: MeasurementSample[]) =>
      evaluateCheck(
        { type: 'lapTime', reason: 'no-lap', band, tooLow: 'too-fast', tooHigh: 'too-slow' },
        { circuit: onTape, definitions, samples },
      );
    expect(lap({ max: 10 }, [])).toMatchObject({ needsRun: true });
    expect(lap({ max: 10 }, circle(5))).toMatchObject({ pass: false, needsRun: true });
    expect(lap({ max: 10 }, circle(9))).toEqual({ pass: true });
    // Only the last few seconds kept, as the app does: the start is the Arena's.
    expect(lap({ max: 10 }, circle(9).slice(-50))).toEqual({ pass: true });
    const fast = lap({ min: 7.9, max: 10 }, circle(9));
    expect(fast).toMatchObject({ pass: false, reason: 'too-fast' });
    expect(fast.pass === false && fast.measured).toBeGreaterThan(7);
    // No lap by the band's end.
    expect(lap({ max: 4 }, circle(5))).toMatchObject({ pass: false, reason: 'too-slow' });
    // Driving away in a straight line is never a lap.
    expect(lap({ max: 10 }, drive(9))).toMatchObject({ needsRun: true });
  });

  it('both need a Run, report their reasons and parse', () => {
    const checks: Check[] = [
      { type: 'onLine', reason: 'lost', tolerance: 0.01, duration: 5, grace: 0.2 },
      { type: 'lapTime', reason: 'lap', band: { max: 30 }, tooLow: 'fast', tooHigh: 'slow' },
    ];
    for (const check of checks) {
      expect(checkNeedsRun(check)).toBe(true);
      expect(v.safeParse(checkSchema, check).success).toBe(true);
    }
    expect(checkReasons(checks[1]!)).toEqual(['lap', 'fast', 'slow']);
    expect(v.safeParse(checkSchema, { type: 'onLine', reason: 'x', tolerance: -1 }).success).toBe(
      false,
    );
  });
});

describe('Family selectors (ADR-0099)', () => {
  const familySeries: Check = {
    type: 'series',
    reason: 'not-in-series',
    parts: [{ family: 'leds' }, { family: 'resistors', settings: { resistance: { min: 100 } } }],
  };
  const withMember = (definitionId: string) => {
    const c = ledCircuit(220);
    return {
      ...c,
      components: c.components.map((x) => (x.id === 'led' ? { ...x, definitionId } : x)),
    };
  };

  it('matches any member of the Family, and nothing outside it', () => {
    for (const member of ['led', 'led-3mm', 'led-10mm', 'uv-led'])
      expect(evaluate(familySeries, withMember(member)).pass, member).toBe(true);
    expect(evaluate(familySeries, withMember('diode')).pass).toBe(false);
  });

  it('still applies Setting constraints to the member', () => {
    const exists: Check = {
      type: 'exists',
      reason: 'needs-resistor',
      part: { family: 'resistors', settings: { resistance: { min: 1000 } } },
    };
    expect(evaluate(exists, ledCircuit(220)).pass).toBe(false);
    expect(evaluate(exists, ledCircuit(2200)).pass).toBe(true);
  });

  it('the schema accepts a known Family and refuses an unknown one or both kind and family', () => {
    const check = (part: unknown) =>
      v.safeParse(checkSchema, { type: 'exists', reason: 'x', part }).success;
    expect(check({ family: 'small-signal-npn' })).toBe(true);
    expect(check({ family: 'not-a-family' })).toBe(false);
    expect(check({ kind: 'led', family: 'leds' })).toBe(false);
  });
});
