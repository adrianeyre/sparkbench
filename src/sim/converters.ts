import type { DigitalState } from './digital';
import type { ContactChange } from './heat';
import type { MnaSystem } from './mna';

/**
 * Converters (ADR-0069): an inverter turning DC into mains AC, and DC-DC
 * buck and boost modules (#246) whose output follows their setpoint, held
 * below their input less their dropout (buck) or at least their input less
 * a diode drop (boost).
 *
 * The output is an ordinary sine voltage source behind an enabling switch.
 * The input is a current source whose current the solver sets after every
 * accepted time step so that the power in equals the power out: (output power
 * + idle power) ÷ (efficiency × input voltage). It lags the output by one
 * step, a fraction of a millisecond, which the converter's own input
 * capacitor smooths, as on a real one.
 *
 * The output starts once the input has held its start voltage for a tenth of
 * a second (a soft start: a solar panel's capacitor charges to near its
 * open-circuit voltage first, so the load lands on the panel's stable side
 * rather than its collapsing one), and stops when
 * the input sags to its stop voltage (a flat battery, or a solar panel that
 * can't keep up), then waits `retryAfter` simulated seconds before trying
 * again. *
 * A DC-DC output then ramps from wherever it was to its setpoint over
 * `DCDC_RAMP`, with the solver's steps kept short meanwhile, as a real
 * module's soft start does. Jumping straight there would charge its output
 * capacitor in one step, and the power that takes would drag a small cell
 * under its stop voltage, so a boost from one Li-ion cell would never start.
 */

interface Converter {
  /** Element indices of the input current source, the output source and its switch. */
  readonly input: number;
  readonly output: number;
  readonly enable: number;
  readonly component: string | undefined;
  running: boolean;
  /** Simulated time before which it won't start again after stopping. */
  retryAt: number;
  /** When the input last reached its start voltage while stopped, or null. */
  readySince: number | null;
  /** When a DC-DC output started, while it is still ramping up, or null. */
  rampSince: number | null;
  /** The output's voltage when it started: the ramp begins there. */
  rampFrom: number;
}

/** How long the input must hold its start voltage before the output starts (s). */
export const SOFT_START = 0.1;
/**
 * How long a DC-DC output takes to ramp from where it was to its setpoint
 * once started (s), as a real module's soft start does: an output that
 * jumped would charge its capacitor in one step, and the power that takes
 * would pull a small cell below its stop voltage at once.
 */
export const DCDC_RAMP = 0.02;

export class ConverterModel {
  readonly #system: MnaSystem;
  readonly #converters: Converter[];

  constructor(system: MnaSystem) {
    this.#system = system;
    this.#converters = system.compiled.flatMap((c, input) => {
      const element = c.element;
      if (element.kind !== 'currentSource' || !element.converter) return [];
      const output = system.byId.get(element.converter.output);
      const enable = system.byId.get(element.converter.enable);
      if (output === undefined || enable === undefined) return [];
      return [
        {
          input,
          output,
          enable,
          component: element.component,
          running: system.states[enable]!.closed,
          retryAt: 0,
          readySince: null,
          rampSince: null,
          rampFrom: 0,
        },
      ];
    });
  }

  get empty(): boolean {
    return this.#converters.length === 0;
  }

  /** The longest step to take now (s): short while a DC-DC output ramps up, so it rises smoothly. */
  stepLimit(): number {
    return this.#converters.some((c) => c.running && c.rampSince !== null)
      ? DCDC_RAMP / 50
      : Infinity;
  }

  /**
   * At an accepted point: sets each input current from the output power, and
   * returns the enabling switches that start or stop a converter now.
   */
  update(time: number, x: Float64Array): ContactChange[] {
    const { compiled, states } = this.#system;
    const at = (i: number) => (i >= 0 ? x[i]! : 0);
    const changes: ContactChange[] = [];
    for (const converter of this.#converters) {
      const state = states[converter.input]!;
      const element = state.element;
      if (element.kind !== 'currentSource' || !element.converter) continue;
      const spec = element.converter;
      const input = compiled[converter.input]!;
      const vin = at(input.a) - at(input.b);
      const enable = states[converter.enable]!.element;
      if (converter.running && vin <= spec.stopVoltage) {
        converter.running = false;
        converter.retryAt = time + spec.retryAfter;
        changes.push({ type: 'switch', element: enable.id, closed: false });
      } else if (!converter.running && vin >= spec.startVoltage && time >= converter.retryAt) {
        converter.readySince ??= time;
        if (time - converter.readySince >= SOFT_START - 1e-12) {
          converter.running = true;
          converter.readySince = null;
          const out = compiled[converter.output]!;
          const switched = compiled[converter.enable]!;
          converter.rampSince = time;
          converter.rampFrom = Math.max(at(switched.b) - at(out.b), 0);
          changes.push({ type: 'switch', element: enable.id, closed: true });
        }
      } else if (!converter.running) {
        converter.readySince = null;
      }
      if (spec.setpoint !== undefined && spec.regulates) {
        // A DC-DC module (#246): a buck can't give more than its input less its
        // dropout; a boost's input passes through its inductor and diode.
        const limit = vin - (spec.headroom ?? 0);
        let target = Math.max(
          spec.regulates === 'down'
            ? Math.min(spec.setpoint, limit)
            : Math.max(spec.setpoint, limit),
          0,
        );
        // Its soft start: from where the output was to the setpoint.
        if (converter.running && converter.rampSince !== null) {
          const done = (time - converter.rampSince) / DCDC_RAMP;
          if (done < 1) target = converter.rampFrom + (target - converter.rampFrom) * done;
          else converter.rampSince = null;
        }
        const outState = states[converter.output]!;
        const out = outState.element;
        if (out.kind === 'voltageSource' && Math.abs(out.voltage - target) > 1e-9)
          outState.element = { ...out, voltage: target };
      }
      let current = 0;
      if (converter.running) {
        const out = compiled[converter.output]!;
        // The branch current flows from + through the source to −: delivering power makes it negative.
        const delivered = -(at(out.a) - at(out.b)) * x[out.branch]!;
        current =
          (Math.max(delivered, 0) + spec.idlePower) /
          (spec.efficiency * Math.max(vin, spec.stopVoltage));
      }
      if (current !== element.current) state.element = { ...element, current };
    }
    return changes;
  }

  /** Each converter's `running`, by Component id. */
  report(): Record<string, DigitalState> {
    const out: Record<string, DigitalState> = {};
    for (const converter of this.#converters)
      if (converter.component !== undefined)
        out[converter.component] = { running: converter.running };
    return out;
  }
}
