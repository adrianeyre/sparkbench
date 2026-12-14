import type { ElectricalNetlist } from '../src/model/netlist/electrical';

/** A reference circuit in our netlist format (ADR-0019). */
export interface ReferenceCircuit {
  /** File name without extension, e.g. 'voltage-divider'. */
  readonly name: string;
  readonly description: string;
  readonly netlist: ElectricalNetlist;
  /** Compare the DC operating point. */
  readonly op?: boolean;
  /** Compare a transient run from t = 0 (capacitors start at their initial voltage). */
  readonly tran?: {
    readonly stop: number;
    readonly sampleInterval: number;
    /** Record (and compare) only these Nodes; all of them when unset. */
    readonly nodes?: readonly string[];
  };
  /**
   * How to compare the transient: sample by sample within 1% (the default), or
   * by the timing of `node` crossing `threshold` (period, high time), within
   * `tolerance`, for oscillators whose sharp edges make samples near an edge
   * meaningless to compare.
   */
  readonly compare?: {
    readonly type: 'timing';
    readonly node: string;
    readonly threshold: number;
    readonly tolerance: number;
  };
  /**
   * A larger absolute voltage floor (V) for circuits driven by a fast waveform,
   * where a few nanoseconds' difference in when a diode switches is millivolts
   * at a zero crossing. The 1% relative band still applies. Default 1 µV.
   */
  readonly voltageFloor?: number;
  /**
   * ngspice's relative tolerance for this circuit (default 1e-6). A diode
   * clamping an inductor's current at a switching edge can stall ngspice at
   * 1e-6 ("timestep too small"); 1e-4 is still far inside the 1% band.
   */
  readonly spiceReltol?: number;
}

/** ngspice results for one reference circuit, committed to the repo. */
export interface ReferenceFixture {
  readonly circuit: string;
  /** ngspice version that produced the fixture, e.g. 'ngspice-47'. */
  readonly generator: string;
  readonly op?: {
    readonly nodeVoltages: Readonly<Record<string, number>>;
    /** Element currents, nodes[0] → nodes[1] through the element. */
    readonly currents: Readonly<Record<string, number>>;
  };
  readonly tran?: {
    readonly sampleInterval: number;
    readonly times: readonly number[];
    readonly nodeVoltages: Readonly<Record<string, readonly number[]>>;
  };
}
