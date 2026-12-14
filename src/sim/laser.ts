import type { DigitalBlockElement } from '../model';
import type { BusEnvironment, BusHub } from './bus';
import type { LogicModel } from './logic';

/**
 * Laser beams on the Bench (#273, #244). One `LaserBeams` belongs to each
 * Run (in its bus hub), like the IR air (ADR-0084).
 *
 * - **Emitters** are the bare 650 nm laser diode and the KY-008-style laser
 *   module. A small block across each laser diode is powered once the diode
 *   passes its threshold current (its `powerOn` voltage): the diode then
 *   lases and its beam is lit. Below threshold it only glows faintly, as a
 *   dim LED would, and no beam reaches anything.
 * - **Receivers** are the laser receiver modules. Each one's OUT is HIGH
 *   while a lit laser is aimed at it (its **Aimed at it** Setting) and the
 *   beam is not blocked (its `blocked` Stimulus), and LOW otherwise.
 *
 * Which laser points where is not worked out from the Bench layout: any lit
 * laser counts for every receiver aimed at one.
 */

/** A receiver as the beams see it. */
export interface LaserReceiverPort {
  readonly block: string;
}

export class LaserBeams {
  readonly #env: BusEnvironment;
  readonly #receivers: LaserReceiverPort[] = [];
  /** Emitters lasing now, by block id. */
  readonly #lit = new Set<string>();

  constructor(env: BusEnvironment) {
    this.#env = env;
  }

  addReceiver(receiver: LaserReceiverPort): void {
    this.#receivers.push(receiver);
  }

  /** An emitter started or stopped lasing at `time`: every powered receiver looks again. */
  emit(emitter: string, on: boolean, time: number): void {
    const before = this.#lit.size > 0;
    if (on) this.#lit.add(emitter);
    else this.#lit.delete(emitter);
    if (before === this.#lit.size > 0) return;
    for (const r of this.#receivers)
      if (this.#env.powered(r.block)) this.#env.wake(r.block, time, 'laser');
  }

  /** Whether any laser on the Bench is lasing now. */
  get lit(): boolean {
    return this.#lit.size > 0;
  }
}

/**
 * A laser diode's beam: lit while its block is powered, which is while the
 * diode carries at least its threshold current (the block's `powerOn`).
 */
export function laserEmitter(
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const id = element?.id ?? '';
  let lasing = false;
  return {
    update(ctx, cause) {
      if (cause.type !== 'power' || lasing) return;
      lasing = true;
      bus?.laser.emit(id, true, ctx.time);
    },
    powerOff(time) {
      if (!lasing) return;
      lasing = false;
      bus?.laser.emit(id, false, time);
    },
    report: () => ({ lasing }),
  };
}

/**
 * A laser receiver module: OUT is HIGH while a lit laser is aimed at it
 * (`params.aimed`) and nothing blocks the beam (the `blocked` Stimulus).
 */
export function laserReceiver(
  _params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  if (element && bus) bus.laser.addReceiver({ block: element.id });
  let seen = false;
  return {
    update(ctx) {
      const aimed = (ctx.params.aimed ?? 1) !== 0;
      const blocked = ctx.stimuli.blocked === true;
      seen = aimed && !blocked && (bus?.laser.lit ?? false);
      ctx.drive('out', seen);
    },
    report: () => ({ laserSeen: seen }),
  };
}

/**
 * A flashing LED's built-in oscillator: once powered it pulls its output low
 * (the LED on) and lets it go (off) in turn, every `halfPeriod` seconds.
 */
export function flasher(params: Readonly<Record<string, number>>): LogicModel {
  let on = false;
  let generation = 0;
  const half = () => Math.max(1e-3, params.halfPeriod ?? 0.25);
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        generation += 1;
        on = true;
        ctx.drive('out', false);
        ctx.wake(ctx.time + half(), `flash:${generation}`);
        return;
      }
      if (cause.type !== 'wake' || cause.tag !== `flash:${generation}`) return;
      on = !on;
      ctx.drive('out', !on);
      ctx.wake(ctx.time + half(), `flash:${generation}`);
    },
    powerOff() {
      generation += 1;
      on = false;
    },
    report: () => ({ flashOn: on }),
  };
}
