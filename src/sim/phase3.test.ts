import { describe, expect, it } from 'vitest';
import {
  buildElectricalNetlist,
  builtInDefinitions,
  deriveNetlist,
  pinKey,
  sampleIntervalFor,
  OPAMP_OUTPUT_HEADROOM,
  type Circuit,
  type Component,
  type SettingValue,
} from '../model';
import { circuit, onBench, pin, wire } from '../model/testing/builders';
import { solveDc } from './dc';
import { defaultNewtonOptions } from './newton';
import { Run } from './run';

/**
 * Semiconductors, ICs and displays in real Circuits (#65, #66, #69, #71, #77):
 * Components on the Bench joined by Wires, through the same netlist the app
 * builds. Reference accuracy against ngspice is in reference/.
 */

type Part = readonly [id: string, definitionId: string, settings?: Record<string, SettingValue>];

/** Components, and Nets given as lists of `component.pin` joined by Wires. */
function build(parts: readonly Part[], nets: readonly (readonly string[])[]): Circuit {
  const components: Component[] = parts.map(([id, def, settings]) => onBench(id, def, settings));
  let n = 0;
  const wires = nets.flatMap((net) =>
    net.slice(1).map((end, i) => {
      const [a, ap] = net[i]!.split('.') as [string, string];
      const [b, bp] = end.split('.') as [string, string];
      return wire(`w${(n += 1)}`, pin(a, ap), pin(b, bp));
    }),
  );
  return circuit({ boards: [], components, wires });
}

const netlistOf = (c: Circuit) => buildElectricalNetlist(c, builtInDefinitions);
const dc = (c: Circuit) => {
  const result = solveDc(netlistOf(c));
  if (result.status !== 'ok') throw new Error(`solve: ${result.status}`);
  return result;
};
/** The voltage of a Pin's Net. */
function nodeVoltage(
  c: Circuit,
  result: { readonly nodeVoltages: Readonly<Record<string, number>> },
  componentId: string,
  pinId: string,
): number {
  const net = deriveNetlist(c, builtInDefinitions).pinNet.get(pinKey(componentId, pinId));
  if (net === undefined) throw new Error(`no Net for ${componentId}.${pinId}`);
  return result.nodeVoltages[net] ?? NaN;
}

/** Runs a Circuit for `seconds` and returns the Run. */
function run(c: Circuit, seconds = 0.005, options = {}) {
  const r = new Run(netlistOf(c), options);
  r.advance(seconds);
  return r;
}

describe('diodes (#65)', () => {
  const ledWithDiode = (reversed: boolean) =>
    build(
      [
        ['bat', 'battery'],
        ['r', 'resistor', { resistance: 470 }],
        ['d', 'diode'],
        ['led', 'led'],
      ],
      [
        ['bat.positive', 'r.1'],
        reversed ? ['r.2', 'd.cathode'] : ['r.2', 'd.anode'],
        reversed ? ['d.anode', 'led.anode'] : ['d.cathode', 'led.anode'],
        ['led.cathode', 'bat.negative'],
      ],
    );

  it('a forward diode passes current to an LED; reversed, it blocks it', () => {
    const forward = dc(ledWithDiode(false));
    const reverse = dc(ledWithDiode(true));
    expect(forward.elements['led/d']!.current).toBeGreaterThan(0.01);
    expect(Math.abs(reverse.elements['led/d']!.current)).toBeLessThan(1e-6);
  });

  it('a 5.1 V zener regulates a 9 V supply to about 5.1 V', () => {
    const c = build(
      [
        ['bat', 'battery'],
        ['r', 'resistor', { resistance: 470 }],
        ['z', 'zener-diode', { voltage: 5.1 }],
        ['load', 'resistor', { resistance: 10_000 }],
      ],
      [
        ['bat.positive', 'r.1'],
        ['r.2', 'z.cathode', 'load.1'],
        ['z.anode', 'load.2', 'bat.negative'],
      ],
    );
    const result = dc(c);
    expect(nodeVoltage(c, result, 'z', 'cathode')).toBeCloseTo(5.1, 1);
  });

  it('a diode straight across a battery raises an over-current Fault and is damaged', () => {
    const c = build(
      [
        ['bat', 'battery'],
        ['d', 'diode', { model: '1N4148' }],
      ],
      [
        ['bat.positive', 'd.anode'],
        ['d.cathode', 'bat.negative'],
      ],
    );
    const r = run(c, 0.002);
    const fault = r.faults.find((f) => f.components.includes('d') && f.kind === 'overCurrent');
    expect(fault).toMatchObject({ severity: 'damage', definitionId: 'diode' });
    expect(fault!.values.rating).toBe(0.3);
    expect(r.isDamaged('d')).toBe(true);
  });

  it('a bridge rectifier gives the same DC polarity whichever way round the input is', () => {
    for (const flipped of [false, true]) {
      const c = build(
        [
          ['src', 'dc-supply', { voltage: 10 }],
          ['br', 'bridge-rectifier'],
          ['load', 'resistor', { resistance: 1000 }],
        ],
        [
          ['src.positive', flipped ? 'br.ac2' : 'br.ac1'],
          ['src.negative', flipped ? 'br.ac1' : 'br.ac2'],
          ['br.positive', 'load.1'],
          ['br.negative', 'load.2'],
        ],
      );
      const result = dc(c);
      // Two diode drops below the input.
      expect(result.elements['load/r']!.voltage).toBeGreaterThan(8);
      expect(result.elements['load/r']!.voltage).toBeLessThan(9.2);
    }
  });

  it('a smoothed bridge rectifier with a floating DC side Runs at any pace without a Fault', () => {
    // The full-wave-smoothing Lesson: the DC side reaches 0 V only through the bridge's diodes.
    const c = build(
      [
        ['gen', 'function-generator', { waveform: 'sine', frequency: 50, amplitude: 8 }],
        ['br', 'bridge-rectifier'],
        ['cap', 'capacitor', { capacitance: 470e-6 }],
        ['r', 'resistor', { resistance: 1000 }],
        ['led', 'led'],
      ],
      [
        ['gen.positive', 'br.ac1'],
        ['gen.negative', 'br.ac2'],
        ['br.positive', 'cap.positive', 'r.1'],
        ['r.2', 'led.anode'],
        ['led.cathode', 'cap.negative', 'br.negative'],
      ],
    );
    const netlist = netlistOf(c);
    const r = new Run(netlist, { sampleInterval: sampleIntervalFor(netlist), now: () => 0 });
    // Uneven targets, like the worker pacing a Run to the wall clock.
    let t = 0;
    for (let i = 0; t < 3 && r.ok; i += 1) {
      t += 0.004 + 0.012 * ((i * 0.618034) % 1);
      r.advance(t, undefined, { exact: true });
    }
    expect(r.faults).toEqual([]);
    expect(r.values().elements['led/d']!.current).toBeGreaterThan(0.002);
  });
});

describe('transistors (#66)', () => {
  /** NPN low-side switch for an LED; the base resistor goes to + (on) or − (off). */
  const npnSwitch = (on: boolean) =>
    build(
      [
        ['bat', 'battery'],
        ['rb', 'resistor', { resistance: 10_000 }],
        ['rc', 'resistor', { resistance: 470 }],
        ['led', 'led'],
        ['q', 'npn-transistor'],
      ],
      [
        on ? ['bat.positive', 'rb.1', 'rc.1'] : ['bat.positive', 'rc.1'],
        ['rb.2', 'q.base'],
        ['rc.2', 'led.anode'],
        ['led.cathode', 'q.collector'],
        on ? ['q.emitter', 'bat.negative'] : ['q.emitter', 'bat.negative', 'rb.1'],
      ],
    );

  it('converges for a saturated switch within the iteration limit, and the LED lights', () => {
    const result = solveDc(netlistOf(npnSwitch(true)));
    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(result.method).toBe('newton');
    expect(result.iterations).toBeLessThanOrEqual(defaultNewtonOptions.maxIterations);
    // Saturated: collector–emitter well under a volt, LED near its design current.
    expect(result.elements['q/q']!.voltage).toBeLessThan(0.3);
    expect(result.elements['led/d']!.current).toBeGreaterThan(0.012);
  });

  it('converges for a cut-off transistor within the iteration limit, and the LED stays dark', () => {
    const result = solveDc(netlistOf(npnSwitch(false)));
    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(result.method).toBe('newton');
    expect(result.iterations).toBeLessThanOrEqual(defaultNewtonOptions.maxIterations);
    expect(Math.abs(result.elements['q/q']!.current)).toBeLessThan(1e-6);
    expect(Math.abs(result.elements['led/d']!.current)).toBeLessThan(1e-6);
  });

  it('a failed solve is a "could not solve" Fault naming the transistor, not a hang', () => {
    const start = performance.now();
    // One Newton iteration can never confirm convergence, so every strategy fails.
    const r = new Run(netlistOf(npnSwitch(true)), { maxIterations: 1 });
    r.advance(0.01);
    expect(performance.now() - start).toBeLessThan(2000);
    expect(r.ok).toBe(false);
    expect(r.faults).toEqual([
      expect.objectContaining({ kind: 'couldNotSolve', components: expect.arrayContaining(['q']) }),
    ]);
  });

  it('a PNP high-side switch turns an LED on when its base is pulled low', () => {
    const c = build(
      [
        ['bat', 'battery'],
        ['rb', 'resistor', { resistance: 10_000 }],
        ['q', 'pnp-transistor'],
        ['rc', 'resistor', { resistance: 470 }],
        ['led', 'led'],
      ],
      [
        ['bat.positive', 'q.emitter'],
        ['q.base', 'rb.1'],
        ['q.collector', 'rc.1'],
        ['rc.2', 'led.anode'],
        ['led.cathode', 'rb.2', 'bat.negative'],
      ],
    );
    const result = dc(c);
    expect(result.elements['q/q']!.current).toBeGreaterThan(0.012);
    expect(result.elements['led/d']!.current).toBeGreaterThan(0.012);
  });

  it('over-power on the transistor raises a damage Fault', () => {
    // Collector straight to 9 V, base driven hard: watts in a 0.625 W part.
    const c = build(
      [
        ['bat', 'battery'],
        ['rb', 'resistor', { resistance: 4700 }],
        ['q', 'npn-transistor'],
      ],
      [
        ['bat.positive', 'rb.1', 'q.collector'],
        ['rb.2', 'q.base'],
        ['q.emitter', 'bat.negative'],
      ],
    );
    const r = run(c, 0.002);
    expect(r.faults.find((f) => f.components.includes('q'))).toMatchObject({
      kind: 'overPower',
      severity: 'damage',
      definitionId: 'npn-transistor',
      values: { rating: 0.625 },
    });
  });

  it('a held push button on the base resistor turns the LED on during a Run', () => {
    const c = build(
      [
        ['bat', 'battery'],
        ['button', 'push-button'],
        ['rb', 'resistor', { resistance: 10_000 }],
        ['rc', 'resistor', { resistance: 470 }],
        ['led', 'led'],
        ['q', 'npn-transistor'],
      ],
      [
        ['bat.positive', 'button.1', 'rc.1'],
        ['button.2', 'rb.1'],
        ['rb.2', 'q.base'],
        ['rc.2', 'led.anode'],
        ['led.cathode', 'q.collector'],
        ['q.emitter', 'bat.negative'],
      ],
    );
    const r = run(c, 0.01);
    // Dark: only the open switch's leakage times β (microamps) reaches the LED.
    expect(r.values().elements['led/d']!.current).toBeLessThan(1e-4);
    r.setStimulus('button', 'pressed', true);
    r.advance(0.02);
    expect(r.values().elements['led/d']!.current).toBeGreaterThan(0.012);
    r.setStimulus('button', 'pressed', false);
    r.advance(0.03);
    expect(r.values().elements['led/d']!.current).toBeLessThan(1e-4);
  });
});

describe('op-amp and comparator (#71)', () => {
  const inverting = (input: number) =>
    build(
      [
        ['vp', 'dc-supply', { voltage: 9 }],
        ['vn', 'dc-supply', { voltage: 9 }],
        ['vin', 'dc-supply', { voltage: input }],
        ['ri', 'resistor', { resistance: 1000 }],
        ['rf', 'resistor', { resistance: 10_000 }],
        ['u', 'op-amp'],
        ['gnd', 'ground'],
      ],
      [
        ['gnd.gnd', 'vp.negative', 'vn.positive', 'vin.negative', 'u.inp'],
        ['vp.positive', 'u.vpos'],
        ['vn.negative', 'u.vneg'],
        ['vin.positive', 'ri.1'],
        ['ri.2', 'rf.1', 'u.inm'],
        ['rf.2', 'u.out'],
      ],
    );

  it('an inverting amplifier with gain −10 amplifies a small input', () => {
    const c = inverting(0.3);
    expect(nodeVoltage(c, dc(c), 'u', 'out')).toBeCloseTo(-3, 2);
  });

  it('an inverting amplifier saturates at the rail limit, not beyond, however hard it is driven', () => {
    for (const input of [2, 5, 9]) {
      const c = inverting(input);
      const out = nodeVoltage(c, dc(c), 'u', 'out');
      // Saturates about 1.5 V inside the −9 V rail, never at or past it.
      expect(out).toBeGreaterThan(-9 + OPAMP_OUTPUT_HEADROOM - 0.25);
      expect(out).toBeLessThan(-9 + OPAMP_OUTPUT_HEADROOM + 0.25);
    }
  });

  it('settles to the amplified value during a Run (slew-limited, then stable)', () => {
    const c = build(
      [
        ['vcc', 'dc-supply', { voltage: 12 }],
        ['vin', 'dc-supply', { voltage: 0.5 }],
        ['rf', 'resistor', { resistance: 10_000 }],
        ['rg', 'resistor', { resistance: 1000 }],
        ['u', 'op-amp'],
      ],
      [
        ['vcc.negative', 'vin.negative', 'rg.2', 'u.vneg'],
        ['vcc.positive', 'u.vpos'],
        ['vin.positive', 'u.inp'],
        ['u.inm', 'rf.2', 'rg.1'],
        ['rf.1', 'u.out'],
      ],
    );
    const r = run(c, 0.02);
    expect(r.faults).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.values().elements['rf/r']!.voltage).toBeCloseTo(5.5 - 0.5, 1);
  });

  it('the output slews at about 0.5 V/µs after an input step, then settles', () => {
    // Voltage follower on ±9 V; a push button steps its input from 0 V to 5 V.
    const c = build(
      [
        ['vp', 'dc-supply', { voltage: 9 }],
        ['vn', 'dc-supply', { voltage: 9 }],
        ['vin', 'dc-supply', { voltage: 5 }],
        ['button', 'push-button'],
        ['rdown', 'resistor', { resistance: 10_000 }],
        ['u', 'op-amp'],
        ['gnd', 'ground'],
      ],
      [
        ['gnd.gnd', 'vp.negative', 'vn.positive', 'vin.negative', 'rdown.2'],
        ['vp.positive', 'u.vpos'],
        ['vn.negative', 'u.vneg'],
        ['vin.positive', 'button.1'],
        ['button.2', 'rdown.1', 'u.inp'],
        ['u.out', 'u.inm'],
      ],
    );
    const r = new Run(netlistOf(c), { sampleInterval: 1e-7 });
    r.advance(1e-6);
    const out = () => nodeVoltage(c, r.values(), 'u', 'out');
    expect(out()).toBeCloseTo(0, 2);
    r.setStimulus('button', 'pressed', true);
    r.advance(3e-6);
    // 2 µs after the step: about 1 V, nowhere near the 5 V it is heading for.
    expect(out()).toBeGreaterThan(0.6);
    expect(out()).toBeLessThan(1.4);
    r.advance(30e-6);
    expect(out()).toBeCloseTo(5, 1);
  });

  /** LM393 channel 1 comparing a fixed 4.5 V on + with `minus` volts on −. */
  const comparatorCircuit = (minus: number, pullUp: boolean) =>
    build(
      [
        ['vcc', 'dc-supply', { voltage: 9 }],
        ['vm', 'dc-supply', { voltage: minus }],
        ['r1', 'resistor', { resistance: 10_000 }],
        ['r2', 'resistor', { resistance: 10_000 }],
        ['load', 'resistor', { resistance: 100_000 }],
        ...(pullUp ? ([['pull', 'resistor', { resistance: 10_000 }]] as const) : []),
        ['u', 'comparator'],
      ],
      [
        ['vcc.positive', 'u.vcc', 'r1.1', ...(pullUp ? ['pull.1'] : [])],
        ['vcc.negative', 'vm.negative', 'u.gnd', 'r2.2', 'load.2'],
        ['r1.2', 'r2.1', 'u.in1p'],
        ['vm.positive', 'u.in1m'],
        ['u.out1', 'load.1', ...(pullUp ? ['pull.2'] : [])],
      ],
    );

  it('the comparator output switches as the inputs cross, with a pull-up resistor', () => {
    const below = comparatorCircuit(4.4, true);
    const above = comparatorCircuit(4.6, true);
    expect(nodeVoltage(below, dc(below), 'u', 'out1')).toBeGreaterThan(8);
    expect(nodeVoltage(above, dc(above), 'u', 'out1')).toBeLessThan(0.4);
  });

  it('without a pull-up resistor the open-collector output never goes high', () => {
    const below = comparatorCircuit(4.4, false);
    expect(nodeVoltage(below, dc(below), 'u', 'out1')).toBeLessThan(0.1);
  });
});

describe('displays (#69, #77)', () => {
  /** A common-cathode 7-segment display with the given segments driven from 9 V. */
  const display = (segments: Record<string, number | null>) => {
    const entries = Object.entries(segments);
    return build(
      [
        ['bat', 'battery'],
        ['disp', 'seven-segment-cc'],
        ...entries.flatMap(([s, ohms]) =>
          ohms === null ? [] : ([[`r${s}`, 'resistor', { resistance: ohms }]] as const),
        ),
      ],
      [
        ['bat.positive', ...entries.map(([s, ohms]) => (ohms === null ? `disp.${s}` : `r${s}.1`))],
        ...entries.flatMap(([s, ohms]) => (ohms === null ? [] : [[`r${s}.2`, `disp.${s}`]])),
        ['disp.com1', 'bat.negative'],
      ],
    );
  };

  it('segments a, b and c through resistors light only those segments', () => {
    const result = dc(display({ a: 470, b: 470, c: 470 }));
    for (const s of ['a', 'b', 'c'])
      expect(result.elements[`disp/${s}`]!.current).toBeGreaterThan(0.01);
    for (const s of ['d', 'e', 'f', 'g', 'dp'])
      expect(Math.abs(result.elements[`disp/${s}`]!.current)).toBeLessThan(1e-6);
  });

  it('a segment with no resistor gets its own burn-out Fault; the others keep working', () => {
    const r = run(display({ a: null, b: 470 }), 0.002);
    const faults = r.faults.filter((f) => f.components.includes('disp'));
    expect(faults).toEqual([
      expect.objectContaining({
        id: 'overCurrent:disp:a',
        kind: 'overCurrent',
        severity: 'damage',
        channel: 'a',
        led: true,
      }),
    ]);
    expect(faults[0]!.values.suggestedResistance).toBeGreaterThan(300);
    expect(r.values().elements['disp/b']!.current).toBeGreaterThan(0.01);
  });

  it('each RGB channel without a resistor gets its own burn-out Fault', () => {
    const c = build(
      [
        ['bat', 'battery'],
        ['rgb', 'rgb-led-cc'],
      ],
      [
        ['bat.positive', 'rgb.red', 'rgb.green', 'rgb.blue'],
        ['rgb.common', 'bat.negative'],
      ],
    );
    const r = run(c, 0.002);
    const ids = r.faults.filter((f) => f.kind === 'overCurrent').map((f) => f.id);
    expect(ids.sort()).toEqual([
      'overCurrent:rgb:blue',
      'overCurrent:rgb:green',
      'overCurrent:rgb:red',
    ]);
  });

  it('a common-anode RGB LED lights a channel pulled low through a resistor', () => {
    const c = build(
      [
        ['bat', 'battery'],
        ['r', 'resistor', { resistance: 470 }],
        ['rgb', 'rgb-led-ca'],
      ],
      [
        ['bat.positive', 'rgb.common'],
        ['rgb.green', 'r.1'],
        ['r.2', 'bat.negative'],
      ],
    );
    const result = dc(c);
    expect(result.elements['rgb/green']!.current).toBeGreaterThan(0.01);
    expect(Math.abs(result.elements['rgb/red']!.current)).toBeLessThan(1e-6);
  });
});
