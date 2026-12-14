import { NecDecoder } from '../ir';
import type { Runtime } from './interpreter';
import {
  arg,
  callback,
  checkPin,
  defineClass,
  fn,
  module,
  object,
  pinNumber,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { asInt } from './operations';
import { raise, truthy, type Args, type PyModule, type PyObject, type Value } from './values';

/**
 * micropython_ir (#234), NEC only, as on a real MicroPython board:
 *
 * - `ir_rx.nec`: `NEC_8(pin, callback, *args)` and `NEC_16` decode NEC from
 *   the Pin's edges (through `watchPin`, #225) and call
 *   `callback(data, addr, ctrl, *args)` as an interrupt handler (ADR-0087):
 *   `data` is the command, or `REPEAT` (−1) for a repeat code, with the last
 *   address. Other errors go to `error_function`'s function (none by default).
 * - `ir_rx.print_error`: `print_error(data)` prints an error code's meaning.
 * - `ir_tx.nec`: `NEC(pin)` and `transmit(addr, data)` send NEC on the Pin,
 *   for an infrared LED (ADR-0091), without waiting, as the real one does.
 */

/** micropython_ir's error codes (`IR_RX.REPEAT` …). */
const CODES = {
  REPEAT: -1n,
  BADSTART: -2n,
  BADBLOCK: -3n,
  BADREP: -4n,
  OVERRUN: -5n,
  BADDATA: -6n,
  BADADDR: -7n,
} as const;

/** `print_error`'s words, as micropython_ir prints them. */
const ERROR_TEXT: Readonly<Record<string, string>> = {
  '-1': 'Repeat',
  '-2': 'Invalid start pulse',
  '-3': 'Error: bad block',
  '-4': 'Error: repeat',
  '-5': 'Error: overrun',
  '-6': 'Error: invalid data',
  '-7': 'Error: invalid address',
};

export function irRxNecModule(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const receiver = (name: string, extended: boolean) =>
    defineClass(
      name,
      (a, cls) => {
        const pin = checkPin(pinNumber(arg(a, 0, 'pin'), board, name), board, name);
        const handler = callback(arg(a, 1, 'callback'), name);
        if (handler === null)
          return raise('TypeError', `${name} needs a function`, 'pyType', { operation: name });
        const extra = a.args.slice(2);
        // A Pin number (not a Pin set up as an input) still listens, as an input.
        if (typeof arg(a, 0, 'pin') === 'bigint') host.pinMode(pin, 'input', rt.now());
        const self: PyObject = object(cls, { pin, errf: null, stop: null, address: 0n });
        const source = `ir_rx:${pin}`;
        const decoder = new NecDecoder((frame) => {
          let data: bigint;
          let address = 0n;
          if (frame.type === 'repeat') {
            data = CODES.REPEAT;
            address = self.state.address as bigint;
          } else if (frame.type === 'error') {
            data =
              frame.reason === 'badStart'
                ? CODES.BADSTART
                : frame.reason === 'badRepeat'
                  ? CODES.BADREP
                  : CODES.BADBLOCK;
          } else if (frame.badCommand) {
            data = CODES.BADDATA;
          } else if (frame.extended && !extended) {
            data = CODES.BADADDR;
          } else {
            data = BigInt(frame.command);
            address = BigInt(frame.address);
            self.state.address = address;
          }
          if (data >= CODES.REPEAT) {
            rt.interrupt(source, handler, [data, address, 0n, ...extra]);
            return;
          }
          const errf = self.state.errf as Value;
          if (errf !== null) rt.interrupt(`${source}:error`, errf, [data]);
        });
        self.state.stop = host.watchPin?.(pin, (high, time) => decoder.edge(high, time)) ?? null;
        return self;
      },
      {
        error_function: (self, a) => {
          self.state.errf = callback(arg(a, 0, 'func'), 'error_function');
          return null;
        },
        close: (self) => {
          (self.state.stop as (() => void) | null)?.();
          self.state.stop = null;
          rt.cancelInterrupt(`ir_rx:${self.state.pin as number}`);
          return null;
        },
      },
      { attrs: { ...CODES } },
    );
  return module('ir_rx.nec', {
    NEC_8: receiver('NEC_8', false),
    NEC_16: receiver('NEC_16', true),
  });
}

export function irPrintErrorModule(rt: Runtime): PyModule {
  return module('ir_rx.print_error', {
    print_error: fn('print_error', (a: Args) => {
      const data = arg(a, 0, 'data');
      const code = typeof data === 'bigint' ? String(data) : '';
      rt.print(`${ERROR_TEXT[code] ?? `Unknown error code: ${code}`}\n`);
      return null;
    }),
  });
}

export function irTxNecModule(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const send = (self: PyObject, method: string, args: readonly number[]) =>
    host.library?.(`IRsend.${method}`, 0, [self.state.pin as number, ...args], rt.now());
  const NEC = defineClass(
    'NEC',
    (a, cls) => {
      const pin = checkPin(pinNumber(arg(a, 0, 'pin'), board, 'NEC'), board, 'NEC');
      host.pinMode(pin, 'output', rt.now());
      host.digitalWrite(pin, false, rt.now());
      return object(cls, { pin });
    },
    {
      transmit: (self, a) => {
        const address = Number(asInt(arg(a, 0, 'addr') ?? 0n, 'transmit'));
        const data = Number(asInt(arg(a, 1, 'data') ?? 0n, 'transmit'));
        const validate = arg(a, 3, 'validate');
        if (validate !== undefined && truthy(validate)) {
          if (address < 0 || address > 0xffff)
            raise('ValueError', 'Address out of range', 'pyValue', { name: 'transmit' });
          if (data < 0 || data > 0xff)
            raise('ValueError', 'Data out of range', 'pyValue', { name: 'transmit' });
        }
        send(self, 'transmit', [address & 0xffff, data & 0xff, 0]);
        return null;
      },
      repeat: (self) => {
        send(self, 'repeat', []);
        return null;
      },
    },
  );
  return module('ir_tx.nec', { NEC });
}
