import { describe, expectTypeOf, it } from 'vitest';
import { assertNever, type PageToWorker, type WorkerToPage } from './protocol';

describe('worker protocol types', () => {
  it('rejects unknown message types at compile time', () => {
    // @ts-expect-error 'launch' is not a page → worker message.
    const bogus: PageToWorker = { type: 'launch' };
    // @ts-expect-error A known type with a missing field is rejected too.
    const incomplete: PageToWorker = { type: 'setTimeScale' };
    // @ts-expect-error Only the presets are valid Time scales.
    const scale: PageToWorker = { type: 'setTimeScale', timeScale: 0.5 };
    // @ts-expect-error 'progress' is not a worker → page message.
    const reply: WorkerToPage = { type: 'progress' };
    void [bogus, incomplete, scale, reply];
  });

  it('makes handlers exhaustive: a switch that misses a message type fails to compile', () => {
    const handle = (message: PageToWorker): string => {
      switch (message.type) {
        case 'load':
        case 'start':
        case 'pause':
        case 'reset':
        case 'step':
        case 'setTimeScale':
        case 'setSetting':
        case 'setStimulus':
          return message.type;
        default:
          // @ts-expect-error 'debugSlowdown' is not handled, so `message` is not `never`.
          return assertNever(message);
      }
    };
    expectTypeOf(handle).parameter(0).toEqualTypeOf<PageToWorker>();
  });

  it('page and worker share the same types', () => {
    expectTypeOf<Extract<WorkerToPage, { type: 'snapshot' }>['requestedTimeScale']>().toEqualTypeOf<
      1 | 0.1 | 0.01
    >();
  });
});
