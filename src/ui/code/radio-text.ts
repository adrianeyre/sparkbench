import { m } from '../../paraglide/messages.js';
import { PHONE, type RadioLoss } from '../../sim/radio';
import type { RadioRecord } from '../simulation/run-output';

/**
 * Text for the Network monitor's radio list and the pretend phone's terminal
 * (#223, #247). Framework-free, so it is tested in Node.
 */

/** Why a message was lost, as the radio list shows it. */
const LOSS_TEXT: Record<RadioLoss, () => string> = {
  noReceiver: m['radio.lost.noReceiver'],
  unpowered: m['radio.lost.unpowered'],
  channel: m['radio.lost.channel'],
  address: m['radio.lost.address'],
  dataRate: m['radio.lost.dataRate'],
  payloadSize: m['radio.lost.payloadSize'],
  notListening: m['radio.lost.notListening'],
  rxFull: m['radio.lost.rxFull'],
  pairName: m['radio.lost.pairName'],
  role: m['radio.lost.role'],
  atMode: m['radio.lost.atMode'],
  pairedElsewhere: m['radio.lost.pairedElsewhere'],
  frequency: m['radio.lost.frequency'],
  spreadingFactor: m['radio.lost.spreadingFactor'],
  bandwidth: m['radio.lost.bandwidth'],
  syncWord: m['radio.lost.syncWord'],
};

export const radioLossText = (loss: RadioLoss): string => LOSS_TEXT[loss]();

/** The most bytes a row shows before "…". */
export const RADIO_BYTES_SHOWN = 16;

/** A message's bytes in hex, then as text where they are printable. */
export function radioBytes(bytes: readonly number[]): string {
  const shown = bytes.slice(0, RADIO_BYTES_SHOWN);
  const hex = shown.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
  const more = bytes.length > shown.length ? ' …' : '';
  const printable =
    bytes.length > 0 && bytes.every((b) => (b >= 32 && b < 127) || b === 10 || b === 13);
  const text = printable ? ` “${String.fromCharCode(...bytes).replace(/\r?\n/g, '⏎')}”` : '';
  return `${hex}${more}${text}`;
}

/** One line of the pretend phone's terminal. */
export interface PhoneLine {
  readonly id: number;
  readonly fromPhone: boolean;
  readonly text: string;
}

/** The text between the pretend phone and its HC-05s, in order. */
export function radioPhoneLines(radio: readonly RadioRecord[]): PhoneLine[] {
  return radio.flatMap((r) => {
    if (r.link !== 'bluetooth' || r.lost !== undefined) return [];
    const fromPhone = r.from === PHONE;
    if (!fromPhone && !r.to.includes(PHONE)) return [];
    return [{ id: r.id, fromPhone, text: String.fromCharCode(...r.bytes) }];
  });
}
