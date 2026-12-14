import {
  VEML6070,
  VEML6070_ADDRESSES,
  type DigitalBlockElement,
  type StimulusValue,
} from '../model';
import type { BusHub } from './bus';
import type { LogicModel } from './logic';

/**
 * The VEML6070 UV sensor on I2C (#235, ADR-0063). Unlike a register device it
 * answers three addresses: a byte written to 0x38 is its command (integration
 * time, shutdown, acknowledge settings); a read of 0x39 gives the high byte of
 * the latest count and a read of 0x38 the low byte; a read of the alert
 * response address 0x0C clears a pending acknowledge.
 *
 * The count is the UV index Stimulus × 187 for one integration time (1 T, a
 * 270 kΩ Rset), so ½ T counts half as much and 4 T four times, up to 65535.
 */

/** Integration time from the command's IT bits (3:2), in multiples of 1 T. */
export const VEML6070_INTEGRATION = [0.5, 1, 2, 4] as const;

/** The command register after power-up: IT = ½ T, running. */
export const VEML6070_POWER_ON_COMMAND = 0x02;

/** The count for a UV index at an integration time setting (0–3). */
export function veml6070Count(uvIndex: number, integration: number): number {
  const factor = VEML6070_INTEGRATION[integration & 3]!;
  return Math.max(0, Math.min(0xffff, Math.round(uvIndex * VEML6070.countsPerIndex * factor)));
}

export function veml6070Device(
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Readonly<Record<string, StimulusValue>> = element?.stimuli ?? {};
  let command = VEML6070_POWER_ON_COMMAND;
  /** The latest finished count: it stays while the sensor is shut down. */
  let count = 0;
  const shutDown = () => (command & 0x01) !== 0;
  const measure = () => {
    if (!shutDown()) count = veml6070Count(Number(stimuli.uvIndex ?? 0), (command >> 2) & 3);
    return count;
  };

  const sda = element?.inputs.sda?.node;
  const scl = element?.inputs.scl?.node;
  if (element && bus && sda !== undefined && scl !== undefined) {
    const at = (address: number, read: () => number, write?: (b: number) => void) =>
      bus.addDevice({
        block: element.id,
        component: element.component ?? element.id,
        sda,
        scl,
        gnd: element.gnd,
        address: () => address,
        write(bytes) {
          if (write && bytes.length > 0) write(bytes[bytes.length - 1]! & 0xff);
        },
        read(n) {
          return Array.from({ length: n }, () => read());
        },
      });
    at(
      VEML6070_ADDRESSES.command,
      () => measure() & 0xff,
      (b) => {
        command = b;
      },
    );
    at(VEML6070_ADDRESSES.high, () => (measure() >> 8) & 0xff);
    // Reading the alert response address clears an acknowledge; none is ever pending here.
    at(VEML6070_ADDRESSES.alert, () => 0);
  }

  return {
    update(ctx, cause) {
      // The engine changes this object in place when a Stimulus moves.
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        command = VEML6070_POWER_ON_COMMAND;
        count = 0;
      }
    },
    report() {
      return { uvIntegration: VEML6070_INTEGRATION[(command >> 2) & 3]!, uvShutDown: shutDown() };
    },
  };
}
