import type { Runtime } from './interpreter';
import { arg, callback, defineClass, object, type PythonHost } from './modules';
import { asInt, asNumber } from './operations';
import { raise, type Args, type PyClass, type PyObject } from './values';

/**
 * `machine.Timer` (#225, #226): a callback every `period` ms (or `freq` times
 * a second), or once. Its callback runs as an interrupt handler (ADR-0087):
 * between the Program's statements at the right simulated time, while the
 * Program sleeps too, and after its last line.
 */

const ONE_SHOT = 0n;
const PERIODIC = 1n;

export function timerClass(host: PythonHost, rt: Runtime): PyClass {
  let timers = 0;

  const stop = (self: PyObject) => {
    (self.state.cancel as (() => void) | null)?.();
    self.state.cancel = null;
    rt.cancelInterrupt(self.state.source as string);
  };

  /** The timer's settings, from `init(...)` or the constructor's keywords. */
  const start = (self: PyObject, a: Args) => {
    stop(self);
    const mode = a.keywords.get('mode') ?? PERIODIC;
    if (mode !== ONE_SHOT && mode !== PERIODIC)
      raise('ValueError', 'invalid timer mode', 'pyValue', { name: 'mode' });
    const period = a.keywords.get('period');
    const freq = a.keywords.get('freq');
    let seconds: number;
    if (freq !== undefined && freq !== null) {
      const hz = asNumber(freq, 'freq');
      if (!(hz > 0)) raise('ValueError', 'freq must be positive', 'pyValue', { name: 'freq' });
      seconds = 1 / hz;
    } else if (period !== undefined && period !== null) {
      // `tick_hz` sets the unit of `period` (1000 by default: milliseconds).
      const tick = asNumber(a.keywords.get('tick_hz') ?? 1000n, 'tick_hz');
      seconds = asNumber(period, 'period') / tick;
    } else seconds = -1;
    if (!(seconds > 0 && Number.isFinite(seconds)))
      raise('ValueError', 'Timer needs a period or freq', 'pyValue', { name: 'period' });
    const handler = callback(a.keywords.get('callback'), 'Timer');
    const at = host.at;
    if (handler === null || !at) return;
    // Counted from init, so late callbacks never push the next ones back.
    const origin = rt.now();
    const tick = (k: number) => {
      self.state.cancel = at(origin + k * seconds, () => {
        self.state.cancel = null;
        rt.interrupt(self.state.source as string, handler, [self]);
        if (mode !== ONE_SHOT) tick(k + 1);
      });
    };
    tick(1);
  };

  return defineClass(
    'Timer',
    (a, cls) => {
      const id = arg(a, 0, 'id');
      const self = object(cls, {
        id: id === undefined || id === null ? -1 : Number(asInt(id, 'Timer')),
        source: `timer:${timers++}`,
        cancel: null,
      });
      if (['mode', 'period', 'freq', 'callback'].some((k) => a.keywords.has(k))) start(self, a);
      return self;
    },
    {
      init: (self, a) => (start(self, a), null),
      deinit: (self) => (stop(self), null),
    },
    { attrs: { ONE_SHOT, PERIODIC } },
  );
}
