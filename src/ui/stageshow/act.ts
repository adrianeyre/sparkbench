/**
 * The script API a Stage hands its illustration each loop: it drives the scene
 * state and the cursor, measures named targets, and stops the moment its
 * signal aborts (the Stage left the screen, the layout changed, or motion was
 * reduced). A Svelte port of the `Act` in Benji Taylor's Stageshow kit (MIT;
 * see ./LICENSE.md), cut down to what Sparkbench's illustrations use.
 *
 * These are authored illustrations, not browser automation: `click()` draws
 * the cursor pressing, `set()` changes the scene.
 */
import { tick } from 'svelte';

export interface Point {
  x: number;
  y: number;
}

export interface Rect extends Point {
  width: number;
  height: number;
}

/** A named `data-target` inside the Stage, or a point in stage pixels. */
export type Target = string | Point;

export type Layout = 'wide' | 'compact';

export interface Act<S> {
  /** Which design is showing: the wide one or the phone column's compact one. */
  readonly layout: Layout;
  /** Merge a patch into scene state; resolves once it has painted, so rects are fresh. */
  set(patch: Partial<S> | ((s: S) => Partial<S>)): Promise<void>;
  /** Apply a patch with transitions off, for resets nothing on screen should explain. */
  snap(patch: Partial<S> | ((s: S) => Partial<S>)): Promise<void>;
  wait(ms: number): Promise<void>;
  /** Where a target is now, in stage pixels. */
  rect(name: string): Rect;
  center(name: string): Point;
  /** Move the cursor in a hand-like arc. Hovering a target marks it data-hover. */
  move(to: Target, opts?: { duration?: number }): Promise<void>;
  /** Move (if given a target) and press. */
  click(to?: Target): Promise<void>;
  /** Start fn for each item, `gap` ms apart, and wait for them all. */
  stagger<T>(
    items: readonly T[],
    fn: (item: T, i: number) => Promise<void> | void,
    gap?: number,
  ): Promise<void>;
  /** Name the current beat: sets data-mark on the stage (Stageshow's film.mjs --at). */
  mark(name: string): void;
}

export class Aborted extends Error {
  constructor() {
    super('stage stopped');
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export interface ActHost<S> {
  stage: HTMLElement;
  cursor: HTMLElement | null;
  layout: Layout;
  signal: AbortSignal;
  state: () => S;
  apply: (patch: Partial<S>) => void;
  /** Where the cursor starts, in stage pixels. */
  rest: Point;
}

export function createAct<S>(host: ActHost<S>): Act<S> {
  const { stage, cursor, signal } = host;
  const pos: Point = { ...host.rest };
  let hovered: HTMLElement | null = null;

  const check = () => {
    if (signal.aborted) throw new Aborted();
  };

  const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

  const wait = (ms: number) =>
    new Promise<void>((resolve, reject) => {
      if (signal.aborted) return reject(new Aborted());
      const id = window.setTimeout(() => {
        signal.removeEventListener('abort', stop);
        resolve();
      }, ms);
      const stop = () => {
        window.clearTimeout(id);
        reject(new Aborted());
      };
      signal.addEventListener('abort', stop, { once: true });
    });

  const tween = (ms: number, step: (t: number) => void) =>
    new Promise<void>((resolve, reject) => {
      const start = performance.now();
      const loop = (now: number) => {
        if (signal.aborted) return reject(new Aborted());
        const t = clamp((now - start) / ms, 0, 1);
        step(t);
        if (t < 1) requestAnimationFrame(loop);
        else resolve();
      };
      requestAnimationFrame(loop);
    });

  const place = (p: Point) => {
    pos.x = p.x;
    pos.y = p.y;
    if (cursor) cursor.style.transform = `translate(${p.x}px, ${p.y}px)`;
  };
  place(pos);

  const el = (name: string) => stage.querySelector<HTMLElement>(`[data-target="${name}"]`);

  /** Layout rect relative to the stage, in design pixels (undoing the stage's scale). */
  const rect = (name: string): Rect => {
    const target = el(name);
    if (!target) {
      console.warn(`[stageshow] no target "${name}"`);
      return { x: 0, y: 0, width: 0, height: 0 };
    }
    const s = stage.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const scale = s.width / stage.offsetWidth || 1;
    return {
      x: (r.left - s.left) / scale,
      y: (r.top - s.top) / scale,
      width: r.width / scale,
      height: r.height / scale,
    };
  };

  const center = (name: string): Point => {
    const r = rect(name);
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  };

  const resolve = (to: Target): Point => (typeof to === 'string' ? center(to) : to);

  const hover = (next: HTMLElement | null) => {
    if (hovered === next) return;
    hovered?.removeAttribute('data-hover');
    next?.setAttribute('data-hover', '');
    hovered = next;
  };

  const settle = async () => {
    await tick();
    await frame();
    check();
  };

  const merge = (patch: Partial<S> | ((s: S) => Partial<S>)) =>
    host.apply(typeof patch === 'function' ? patch(host.state()) : patch);

  const act: Act<S> = {
    layout: host.layout,
    async set(patch) {
      check();
      merge(patch);
      await settle();
    },
    async snap(patch) {
      check();
      stage.setAttribute('data-snap', '');
      merge(patch);
      await settle();
      await frame();
      stage.removeAttribute('data-snap');
    },
    wait,
    rect,
    center,
    async move(to, opts) {
      check();
      const from = { ...pos };
      const end = resolve(to);
      const dist = Math.hypot(end.x - from.x, end.y - from.y);
      hover(null);
      if (dist >= 0.5) {
        // A hand travels in a shallow arc, quicker over short hops.
        const ms = opts?.duration ?? clamp(260 + dist * 0.9, 300, 650);
        const bow = Math.min(dist * 0.08, 24);
        const nx = -(end.y - from.y) / dist;
        const ny = (end.x - from.x) / dist;
        await tween(ms, (t) => {
          const e = easeInOutCubic(t);
          const lift = Math.sin(Math.PI * e) * bow;
          place({
            x: from.x + (end.x - from.x) * e + nx * lift,
            y: from.y + (end.y - from.y) * e + ny * lift,
          });
        });
      }
      check();
      hover(typeof to === 'string' ? el(to) : null);
    },
    async click(to) {
      check();
      if (to !== undefined) {
        await act.move(to);
        await wait(120);
      }
      const target = hovered;
      cursor?.setAttribute('data-pressed', 'true');
      target?.setAttribute('data-pressed', '');
      try {
        await wait(110);
      } finally {
        cursor?.removeAttribute('data-pressed');
        target?.removeAttribute('data-pressed');
      }
    },
    async stagger(items, fn, gap = 60) {
      await Promise.all(
        items.map(async (item, i) => {
          if (i) await wait(i * gap);
          await fn(item, i);
        }),
      );
    },
    mark(name) {
      stage.setAttribute('data-mark', name);
    },
  };
  return act;
}
