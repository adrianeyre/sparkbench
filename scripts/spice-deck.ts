/**
 * Converts a reference circuit (our netlist format) into an ngspice deck and
 * parses ngspice's output back into a fixture. Pure functions; the I/O lives in
 * ref-generate.ts. ngspice is a development tool only and is never bundled
 * (ADR-0010, ADR-0019).
 */
import type {
  DigitalBlockElement,
  ElectricalElement,
  Waveform,
} from '../src/model/netlist/electrical.ts';
import type { ReferenceCircuit, ReferenceFixture } from '../reference/types.ts';

/** Ideal switch resistances, matching src/sim/mna.ts. */
const SWITCH_ON_RESISTANCE = 1e-3;
const SWITCH_OFF_RESISTANCE = 1e9;

export const TRAN_OUTPUT_FILE = 'tran.txt';

export interface SpiceDeck {
  readonly text: string;
  /** SPICE node name for each of our Node names (reference Node → '0'). */
  readonly nodes: ReadonlyMap<string, string>;
  /** SPICE vector to print for each element current, keyed by element id. */
  readonly currents: ReadonlyMap<string, string>;
  /** Factor from the SPICE vector to our sign convention (−1 for a PNP collector current). */
  readonly currentSigns: ReadonlyMap<string, number>;
}

const number = (value: number): string => value.toPrecision(15).replace(/\.?0+(e|$)/, '$1');

/** Square-wave edges in the deck take this long; ours are ideal (forced time steps). */
const EDGE_TIME = 1e-9;

/** A SPICE source specification for a waveform (`PULSE` or `SIN`). */
export function spiceWaveform(w: Waveform): string {
  const period = 1 / w.frequency;
  const low = w.offset - w.amplitude;
  const high = w.offset + w.amplitude;
  switch (w.shape) {
    case 'sine':
      return `SIN(${number(w.offset)} ${number(w.amplitude)} ${number(w.frequency)})`;
    case 'triangle':
      return `PULSE(${number(low)} ${number(high)} 0 ${number(period / 2)} ${number(period / 2)} ${number(EDGE_TIME)} ${number(period)})`;
    case 'square': {
      const duty = w.duty ?? 0.5;
      // Starts high at t = 0 like ours: V1 is the high level, falling after duty × period.
      return `PULSE(${number(high)} ${number(low)} ${number(duty * period)} ${number(EDGE_TIME)} ${number(EDGE_TIME)} ${number((1 - duty) * period - EDGE_TIME)} ${number(period)})`;
    }
  }
}

/** Matches src/sim/digital.ts. */
const INPUT_THRESHOLD = 0.5;
const INPUT_HYSTERESIS = 0.1;
const COMPARATOR_HYSTERESIS = 1e-3;

/**
 * A digital block as an ngspice XSPICE subcircuit (behavioural, like ours):
 * each comparator is a B source feeding a hysteresis switch, read by an
 * `adc_bridge`; the logic is XSPICE digital gates (and an SR latch for the
 * 555); outputs are `dac_bridge`s driving a B source at the supply voltage
 * through the output resistance, or a switch for an open-drain output.
 * Only the logic the reference circuits use is supported.
 */
function digitalBlockDeck(
  block: DigitalBlockElement,
  index: number,
  node: (name: string) => string,
): { lines: string[]; models: string[] } {
  const p = `u${index}`;
  const lines: string[] = [`* digital block ${block.id} (${block.logic})`];
  const models: string[] = [];
  const vcc = node(block.vcc);
  const gnd = node(block.gnd);
  const delay = number(block.propagationDelay);
  lines.push(`V${p}one ${p}one 0 DC 1`);
  models.push(`.model ${p}adc adc_bridge(in_low=0.4 in_high=0.6)`);
  models.push(`.model ${p}dac dac_bridge(out_low=0 out_high=1)`);
  models.push(`.model ${p}buf d_buffer(rise_delay=${delay} fall_delay=${delay})`);

  // Comparator k: digital net `${p}n<name>` is the NOT of the comparator's state.
  const notState: Record<string, string> = {};
  Object.entries(block.inputs).forEach(([name, input], k) => {
    const level =
      input.against === undefined
        ? `(V(${node(input.node)})-V(${gnd}))/max(V(${vcc})-V(${gnd}),1e-3)-${INPUT_THRESHOLD}`
        : `V(${node(input.node)})-V(${node(input.against)})`;
    const hysteresis = input.against === undefined ? INPUT_HYSTERESIS : COMPARATOR_HYSTERESIS;
    lines.push(`B${p}l${k} ${p}l${k} 0 V = ${input.inverted ? `-(${level})` : level}`);
    lines.push(`S${p}c${k} ${p}c${k} 0 ${p}l${k} 0 ${p}sw${k}`);
    lines.push(`R${p}c${k} ${p}one ${p}c${k} 1k`);
    models.push(`.model ${p}sw${k} SW(VT=0 VH=${number(hysteresis)} RON=1e-3 ROFF=1e12)`);
    lines.push(`A${p}d${k} [${p}c${k}] [${p}n${name}] ${p}adc`);
    notState[name] = `${p}n${name}`;
  });

  const digitalOut: Record<string, string> = {};
  const gate = (kind: string, inputs: string[], out: string) => {
    lines.push(`A${p}${out} [${inputs.join(' ')}] ${p}${out} ${p}${kind}`);
    models.push(`.model ${p}${kind} d_${kind}(rise_delay=1e-12 fall_delay=1e-12)`);
  };
  const a = notState['a'];
  const b = notState['b'];
  switch (block.logic) {
    case 'not':
      digitalOut['y'] = a!;
      break;
    // With inverted inputs: and = nor, or = nand, nand = or, nor = and, xor = xor.
    case 'and':
      gate('nor', [a!, b!], 'y0');
      digitalOut['y'] = `${p}y0`;
      break;
    case 'or':
      gate('nand', [a!, b!], 'y0');
      digitalOut['y'] = `${p}y0`;
      break;
    case 'timer555': {
      const thr = notState['threshold']!;
      const trig = notState['trigger']!;
      const reset = notState['reset']!;
      // set = trigger ∧ reset; clear = (threshold ∧ ¬trigger) ∨ ¬reset.
      gate('nor', [trig, reset], 's');
      lines.push(`A${p}thr ${thr} ${p}thr ${p}inv`);
      models.push(`.model ${p}inv d_inverter(rise_delay=1e-12 fall_delay=1e-12)`);
      gate('and', [`${p}thr`, trig], 'r0');
      lines.push(`A${p}r [${p}r0 ${reset}] ${p}r ${p}or`);
      models.push(`.model ${p}or d_or(rise_delay=1e-12 fall_delay=1e-12)`);
      lines.push(`A${p}en ${p}en ${p}hi`);
      models.push(`.model ${p}hi d_pullup(load=1e-12)`);
      lines.push(`A${p}zero ${p}zero ${p}lo`);
      models.push(`.model ${p}lo d_pulldown(load=1e-12)`);
      lines.push(`A${p}latch ${p}s ${p}r ${p}en ${p}zero ${p}zero ${p}q ${p}qn ${p}latch`);
      models.push(
        `.model ${p}latch d_srlatch(sr_delay=1e-12 enable_delay=1e-12 set_delay=1e-12 reset_delay=1e-12 ic=0)`,
      );
      digitalOut['out'] = `${p}q`;
      digitalOut['discharge'] = `${p}q`;
      break;
    }
    default:
      throw new Error(`Digital logic '${block.logic}' is not supported in SPICE decks yet`);
  }

  for (const name of Object.keys(block.outputs)) {
    const source = digitalOut[name];
    if (!source) throw new Error(`${block.id}: no SPICE logic for output ${name}`);
    lines.push(`A${p}b${name} ${source} ${p}db${name} ${p}buf`);
    lines.push(`A${p}a${name} [${p}db${name}] [${p}a${name}] ${p}dac`);
  }
  return { lines, models };
}

export function toSpiceDeck(circuit: ReferenceCircuit): SpiceDeck {
  const { netlist } = circuit;
  const nodes = new Map<string, string>([[netlist.ground, '0']]);
  const node = (name: string): string => {
    let spice = nodes.get(name);
    if (spice === undefined) {
      spice = `n${nodes.size}`;
      nodes.set(name, spice);
    }
    return spice;
  };
  const lines: string[] = [`* ${circuit.name}: ${circuit.description}`];
  const models: string[] = [];
  const currents = new Map<string, string>();
  const currentSigns = new Map<string, number>();

  // Digital blocks replace the output elements they drive.
  const replaced = new Map<string, { block: number; output: string }>();
  (netlist.digital ?? []).forEach((block, i) => {
    const deck = digitalBlockDeck(block, i, node);
    lines.push(...deck.lines);
    models.push(...deck.models);
    for (const [name, output] of Object.entries(block.outputs)) {
      if (output.type === 'pushPull') {
        replaced.set(output.resistor, { block: i, output: name });
        replaced.set(output.source, { block: i, output: name });
      } else if (output.type === 'openDrain')
        replaced.set(output.switch, { block: i, output: name });
      // #277: a block-set resistance or current (ADR-0115) stays its element, at its starting value.
    }
  });

  netlist.elements.forEach((element: ElectricalElement, index) => {
    const k = index + 1;
    const [a, b] = [node(element.nodes[0]), node(element.nodes[1])];
    const driven = replaced.get(element.id);
    if (driven) {
      const block = netlist.digital![driven.block]!;
      const p = `u${driven.block}`;
      const level = `V(${p}a${driven.output})`;
      if (element.kind === 'resistor') {
        // Push-pull: the supply voltage × logic level behind the output resistance.
        lines.push(
          `B${k} x${k} ${b} V = ${level}*(V(${node(block.vcc)})-V(${node(block.gnd)}))`,
          `R${k} ${a} x${k} ${number(block.outputResistance)}`,
        );
      } else if (element.kind === 'switch') {
        // Open drain: on while the logic level is low.
        lines.push(`B${k} k${k} 0 V = 1-${level}`, `S${k} ${a} ${b} k${k} 0 od${k}`);
        models.push(
          `.model od${k} SW(VT=0.5 VH=0.01 RON=${number(SWITCH_ON_RESISTANCE)} ROFF=${number(SWITCH_OFF_RESISTANCE)})`,
        );
      }
      return;
    }
    switch (element.kind) {
      case 'bjt': {
        const e = node(element.nodes[2]);
        lines.push(`Q${k} ${a} ${b} ${e} qmod${k}`);
        models.push(
          `.model qmod${k} ${element.polarity.toUpperCase()}(IS=${number(element.saturationCurrent)} BF=${number(element.forwardBeta)} BR=${number(element.reverseBeta)})`,
        );
        // ngspice's ic is into the collector; ours is positive in normal use for both polarities.
        currents.set(element.id, `@q${k}[ic]`);
        currentSigns.set(element.id, element.polarity === 'pnp' ? -1 : 1);
        break;
      }
      case 'mosfet': {
        if (element.junction) {
          // A JFET's channel (#271): ngspice's JFET with BETA = KP ÷ 2 and the pinch-off as VTO.
          // Its own gate junctions are made negligible (IS): ours are separate diode elements.
          const s = node(element.nodes[2]);
          lines.push(`J${k} ${a} ${b} ${s} jmod${k}`);
          models.push(
            `.model jmod${k} NJF(VTO=${number(element.thresholdVoltage)} BETA=${number(element.transconductance / 2)} LAMBDA=${number(element.channelLengthModulation)} IS=1e-30)`,
          );
          currents.set(element.id, `@j${k}[id]`);
          currentSigns.set(element.id, 1);
          break;
        }
        // Bulk tied to source; the bulk junctions are made negligible (IS) because
        // a body diode, when there is one, is its own diode element.
        const s = node(element.nodes[2]);
        const vto =
          element.polarity === 'pmos' ? -element.thresholdVoltage : element.thresholdVoltage;
        lines.push(`M${k} ${a} ${b} ${s} ${s} mmod${k}`);
        models.push(
          `.model mmod${k} ${element.polarity.toUpperCase()}(LEVEL=1 VTO=${number(vto)} KP=${number(element.transconductance)} LAMBDA=${number(element.channelLengthModulation)} IS=1e-30)`,
        );
        // ngspice's id is into the drain; ours is positive in normal use for both polarities.
        currents.set(element.id, `@m${k}[id]`);
        // ngspice already reports a P-channel drain current positive in normal use.
        currentSigns.set(element.id, 1);
        break;
      }
      case 'resistor':
        lines.push(`R${k} ${a} ${b} ${number(element.resistance)}`);
        currents.set(element.id, `@r${k}[i]`);
        break;
      case 'switch':
        lines.push(
          `R${k} ${a} ${b} ${number(element.closed ? SWITCH_ON_RESISTANCE : SWITCH_OFF_RESISTANCE)}`,
        );
        currents.set(element.id, `@r${k}[i]`);
        break;
      case 'voltageSource': {
        const value = element.waveform
          ? spiceWaveform(element.waveform)
          : element.sine
            ? `DC ${number(element.voltage)} SIN(${number(element.voltage)} ${number(element.sine.amplitude)} ${number(element.sine.frequency)})`
            : `DC ${number(element.voltage)}`;
        if (element.seriesResistance) {
          // Series resistance as a resistor into an internal node; the source current is unchanged.
          const internal = `x${k}`;
          lines.push(`RS${k} ${a} ${internal} ${number(element.seriesResistance)}`);
          lines.push(`V${k} ${internal} ${b} ${value}`);
        } else {
          lines.push(`V${k} ${a} ${b} ${value}`);
        }
        currents.set(element.id, `i(v${k})`);
        break;
      }
      case 'currentSource':
        if (element.current !== 0 || !element.control)
          lines.push(`I${k} ${a} ${b} DC ${number(element.current)}`);
        if (element.control && element.gain) {
          const [p, n] = [node(element.control[0]), node(element.control[1])];
          lines.push(`G${k} ${a} ${b} ${p} ${n} ${number(element.gain)}`);
        }
        break;
      case 'capacitor':
        // 'operatingPoint' has no per-capacitor equivalent under `uic`: leave IC off.
        lines.push(
          typeof element.initialVoltage === 'string'
            ? `C${k} ${a} ${b} ${number(element.capacitance)}`
            : `C${k} ${a} ${b} ${number(element.capacitance)} IC=${number(element.initialVoltage ?? 0)}`,
        );
        currents.set(element.id, `@c${k}[i]`);
        break;
      case 'inductor':
        lines.push(
          `L${k} ${a} ${b} ${number(element.inductance)} IC=${number(element.initialCurrent ?? 0)}`,
        );
        currents.set(element.id, `@l${k}[i]`);
        break;
      case 'diode':
        lines.push(`D${k} ${a} ${b} dmod${k}`);
        models.push(
          `.model dmod${k} D(IS=${number(element.saturationCurrent)} N=${number(element.emissionCoefficient)} RS=${number(element.seriesResistance)}${
            element.breakdownVoltage !== undefined
              ? ` BV=${number(element.breakdownVoltage)} IBV=${number(element.breakdownCurrent ?? 1e-3)}`
              : ''
          })`,
        );
        currents.set(element.id, `@d${k}[id]`);
        break;
    }
  });

  const nodeVectors = [...nodes.values()].filter((n) => n !== '0').map((n) => `v(${n})`);
  const recorded = circuit.tran?.nodes;
  const tranVectors = recorded ? recorded.map((name) => `v(${node(name)})`) : nodeVectors;
  const control = ['.control', 'set numdgt=15', 'set wr_singlescale', 'set wr_vecnames'];
  if (circuit.op) control.push('op', `print ${[...nodeVectors, ...currents.values()].join(' ')}`);
  if (circuit.tran) {
    const { stop, sampleInterval } = circuit.tran;
    // A sine source needs fine steps for an accurate reference: at most 1/1000 of its period.
    const periods = netlist.elements.flatMap((e) =>
      e.kind === 'voltageSource' && e.sine && e.sine.frequency > 0 ? [1 / e.sine.frequency] : [],
    );
    const maxStep = Math.min(sampleInterval, ...periods.map((p) => p / 1000));
    control.push(
      // With digital blocks, small maximum steps so ngspice times each edge's effect closely.
      `tran ${number(sampleInterval)} ${number(stop)} 0 ${number(netlist.digital?.length ? Math.min(maxStep, sampleInterval / 50) : maxStep)} uic`,
      `linearize ${tranVectors.join(' ')}`,
      `wrdata ${TRAN_OUTPUT_FILE} ${tranVectors.join(' ')}`,
    );
  }
  control.push('quit', '.endc');

  const text = [
    ...lines,
    ...models,
    // Tight tolerances so the fixtures are much more accurate than the 1% comparison band.
    `.options reltol=${number(circuit.spiceReltol ?? 1e-6)} abstol=1e-12 vntol=1e-9 gmin=1e-12`,
    ...control,
    '.end',
    '',
  ].join('\n');
  return { text, nodes, currents, currentSigns };
}

/** Reads `name = value` lines from ngspice's `print` output. */
export function parsePrintOutput(stdout: string): Map<string, number> {
  const values = new Map<string, number>();
  for (const line of stdout.split('\n')) {
    const match = /^\s*(\S+)\s+=\s+(\S+)\s*$/.exec(line);
    if (match && Number.isFinite(Number(match[2])))
      values.set(match[1]!.toLowerCase(), Number(match[2]));
  }
  return values;
}

/** Reads a `wrdata` file written with wr_singlescale and wr_vecnames. */
export function parseWrdata(text: string): { names: string[]; rows: number[][] } {
  const [header, ...rest] = text.trim().split('\n');
  const names = (header ?? '')
    .trim()
    .split(/\s+/)
    .map((n) => n.toLowerCase());
  const rows = rest.map((line) => line.trim().split(/\s+/).map(Number));
  return { names, rows };
}

/** Builds the fixture from ngspice's outputs. */
export function toFixture(
  circuit: ReferenceCircuit,
  deck: SpiceDeck,
  generator: string,
  printed: ReadonlyMap<string, number>,
  tran: { names: string[]; rows: number[][] } | undefined,
): ReferenceFixture {
  const ours = [...deck.nodes].filter(([, spice]) => spice !== '0');
  const read = (vector: string): number => {
    const value = printed.get(vector.toLowerCase());
    if (value === undefined) throw new Error(`${circuit.name}: ngspice did not print ${vector}`);
    return value;
  };

  const fixture: { -readonly [K in keyof ReferenceFixture]: ReferenceFixture[K] } = {
    circuit: circuit.name,
    generator,
  };
  if (circuit.op) {
    fixture.op = {
      nodeVoltages: Object.fromEntries(ours.map(([name, spice]) => [name, read(`v(${spice})`)])),
      currents: Object.fromEntries(
        [...deck.currents].map(([id, vector]) => [
          id,
          read(vector) * (deck.currentSigns.get(id) ?? 1),
        ]),
      ),
    };
  }
  if (circuit.tran) {
    if (!tran) throw new Error(`${circuit.name}: no transient output`);
    const column = (vector: string): number => {
      const index = tran.names.indexOf(vector.toLowerCase());
      if (index < 0) throw new Error(`${circuit.name}: no ${vector} in transient output`);
      return index;
    };
    const timeColumn = column('time');
    fixture.tran = {
      sampleInterval: circuit.tran.sampleInterval,
      times: tran.rows.map((row) => row[timeColumn]!),
      nodeVoltages: Object.fromEntries(
        ours
          .filter(([name]) => !circuit.tran!.nodes || circuit.tran!.nodes.includes(name))
          .map(([name, spice]) => {
            const index = column(`v(${spice})`);
            return [name, tran.rows.map((row) => row[index]!)];
          }),
      ),
    };
  }
  return fixture;
}
