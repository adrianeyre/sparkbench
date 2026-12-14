import type { LogicContext, LogicModel } from './logic';

/**
 * Interface chips (#278): the USB-serial bridge (CH340 and FT232 modules) and
 * the MAX232's RS-232 line drivers and receivers. Each is a digital block's
 * logic (ADR-0014); see `drivers.ts` in the model for how each reads its Pins.
 */

const rising = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === true && ctx.previous[input] === false;
const falling = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === false && ctx.previous[input] === true;

/** The baud rate a USB-serial module's Serial monitor uses when none is set. */
export const USB_SERIAL_BAUD = 9600;
/** How long a module's TX or RX LED flashes for each burst of bytes (s). */
export const USB_SERIAL_LED_TIME = 0.02;
/** The module's serial port name (its UART, as its block's `serial` lists it). */
export const USB_SERIAL_PORT = 'UART';

/**
 * A USB-serial bridge (#278): the module is plugged into the Bench's
 * computer, whose Serial monitor shows what arrives on its RXD Pin and sends
 * what is typed out of its TXD Pin, at the module's `baud` Setting.
 *
 * - **Receiving.** RXD is decoded from its real edges (a start bit, 8 data
 *   bits from the lowest, a stop bit), sampling each bit in its middle, as a
 *   board's RX is. So bytes reach it through a level shifter or a MAX232
 *   pair, and a wrong baud rate gives garbage, as on the real thing. Bytes a
 *   Python board sends by message only (ADR-0063) are taken from the message.
 *   With TXD and RXD swapped, or no common ground, nothing arrives.
 * - **Sending.** Typed text goes out on TXD as real edges and, for a board
 *   whose RX is wired straight to TXD, as a message too (ADR-0063).
 * - DTR is pulled low (the computer has the port open); the TX and RX LEDs
 *   flash with traffic.
 */
export function usbSerial(params: Readonly<Record<string, number>>): LogicModel {
  const baud = params.baud && params.baud > 0 ? params.baud : USB_SERIAL_BAUD;
  const bit = 1 / baud;
  let rx: { start: number; value: number } | null = null;
  let rxSeq = 0;
  let generation = 0;
  let txFree = 0;
  let outbox = '';
  let inbox = '';
  let received = 0;
  let sent = 0;
  let ledSeq = 0;

  const flash = (ctx: LogicContext, led: 'rxLed' | 'txLed', until: number) => {
    ctx.drive(led, false);
    ledSeq += 1;
    ctx.wake(until, `led:${led}:${ledSeq}`);
  };

  const transmit = (ctx: LogicContext, text: string) => {
    let t = Math.max(txFree, ctx.time);
    for (const ch of text) {
      const byte = ch.charCodeAt(0) & 0xff;
      ctx.drive('txd', false, t - ctx.time);
      for (let b = 0; b < 8; b++)
        ctx.drive('txd', ((byte >> b) & 1) === 1, t - ctx.time + (b + 1) * bit);
      ctx.drive('txd', true, t - ctx.time + 9 * bit);
      t += 10 * bit;
    }
    txFree = t;
    sent += text.length;
    // A board whose RX is wired straight to TXD takes the edges; a Python board the message.
    ctx.serialSend?.(USB_SERIAL_PORT, text, baud, ctx.time, true);
    flash(ctx, 'txLed', t + USB_SERIAL_LED_TIME);
  };

  const show = (ctx: LogicContext, text: string) => {
    if (text.length === 0) return;
    received += text.length;
    ctx.message({ type: 'serial', text });
    flash(ctx, 'rxLed', ctx.time + USB_SERIAL_LED_TIME);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        generation += 1;
        rx = null;
        txFree = ctx.time;
        ctx.drive('txd', true);
        ctx.drive('dtr', false);
        ctx.release('rxLed');
        ctx.release('txLed');
        return;
      }
      if (cause.type === 'wake') {
        if (cause.tag === 'serial') {
          if (outbox.length > 0) {
            const text = outbox;
            outbox = '';
            transmit(ctx, text);
          }
          if (inbox.length > 0) {
            const text = inbox;
            inbox = '';
            show(ctx, text);
          }
          return;
        }
        if (cause.tag.startsWith('led:')) {
          const [, led, seq] = cause.tag.split(':');
          if (Number(seq) === ledSeq) ctx.release(led!);
          return;
        }
        const m = /^rx:(\d+):(\d+):(\d)$/.exec(cause.tag);
        if (!m || Number(m[1]) !== generation || Number(m[2]) !== rxSeq || rx === null) return;
        const index = Number(m[3]);
        const high = ctx.inputs.rxd ?? false;
        if (index < 8) {
          if (high) rx.value |= 1 << index;
          return;
        }
        // The stop bit must be high, or it was noise (a framing error): drop it.
        const value = rx.value;
        rx = null;
        if (high) show(ctx, String.fromCharCode(value));
        return;
      }
      if (cause.type !== 'inputs') return;
      // RXD fell while idle: a start bit. Sample each bit in its middle.
      if (rx === null && falling(ctx, 'rxd')) {
        rxSeq += 1;
        rx = { start: ctx.time, value: 0 };
        for (let b = 0; b <= 8; b++)
          ctx.wake(ctx.time + (b + 1.5) * bit, `rx:${generation}:${rxSeq}:${b}`);
      }
      if (rising(ctx, 'rxd') && rx !== null && ctx.time - rx.start < 0.5 * bit) rx = null;
    },
    serialInput(text) {
      outbox += text;
    },
    serialReceive(_port, data, _time, edges) {
      // A C board sent these as edges on its TX too, which RXD decodes.
      if (edges) return;
      inbox += data;
    },
    report: () => ({ baud, received, sent }),
  };
}

/**
 * An RS-232 line driver or receiver pair (#278), as in a MAX232: each output
 * is its input inverted while the chip has its logic supply (`logic`), and
 * floats without it. A driver's outputs swing between the charge pump's
 * rails, a receiver's between 0 V and VCC.
 */
export function rs232(): LogicModel {
  return {
    update(ctx) {
      const powered = ctx.inputs.logic ?? false;
      for (const [input, output] of [
        ['a1', 'y1'],
        ['a2', 'y2'],
      ] as const) {
        if (!powered) ctx.release(output);
        else ctx.drive(output, !(ctx.inputs[input] ?? false));
      }
    },
  };
}
