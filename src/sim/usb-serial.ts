import type { LogicContext, LogicModel } from './logic';

/**
 * The USB-serial adapter's chip (#279): an FTDI-style bridge between the
 * computer and a board's UART. A board with no USB socket (the Pro
 * Mini-style board) is programmed and heard through one.
 *
 * - Bytes a board sends on the Net of the adapter's RXD Pin reach the Serial
 *   Monitor as the adapter's own output (ADR-0063: by message, needing a
 *   common ground, whatever the baud rate: the computer opens the port at
 *   the board's).
 * - Text typed into the Serial Monitor for the adapter goes out on its TXD
 *   Pin to the board's RX.
 * - TXD idles HIGH and DTR sits HIGH while the adapter is powered, as an
 *   idle port's lines do.
 */
export function usbSerialAdapter(): LogicModel {
  /** Bytes from the board, waiting for the next update to reach the Serial Monitor. */
  let inbox = '';
  /** Text from the Serial Monitor, waiting to go out on TXD. */
  let outbox = '';
  /** Bytes the adapter has passed on, each way, for its TX and RX lights. */
  let received = 0;
  let sent = 0;

  const flush = (c: LogicContext) => {
    if (inbox !== '') {
      c.message({ type: 'serial', text: inbox });
      received += inbox.length;
      inbox = '';
    }
    if (outbox !== '') {
      c.serialSend?.('Serial', outbox, 0, c.time);
      sent += outbox.length;
      outbox = '';
    }
  };

  return {
    update(c, cause) {
      if (cause.type === 'power') {
        inbox = '';
        outbox = '';
        received = 0;
        sent = 0;
        c.drive('TXD', true);
        c.drive('DTR', true);
        return;
      }
      flush(c);
    },
    serialReceive(_port, data) {
      inbox += data;
    },
    serialInput(text) {
      outbox += text;
    },
    report: () => ({ received, sent }),
  };
}
