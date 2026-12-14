import type { DigitalBlockElement, StimulusValue } from '../model';
import type { BusHub, DhtReading } from './bus';
import { mpr121 } from './input-devices';
import type { LogicModel } from './logic';
import { I2C_PANEL_KINDS, i2cPanel } from './panels';
import { veml6070Device } from './veml6070';
import { ina219Device, max30102Device } from './force-sensors';
import { environmentI2cDevice } from './environment-sensors';
import { expanderDevice } from './expanders';
import { motionDevice } from './motion-sensors';
import { drv2605 } from './big-actuators';

/**
 * Components that talk on a bus (ADR-0063): I2C devices (#172) and DHT
 * sensors (#174). Each registers with the Run's bus hub by its Nets; the hub
 * hands it what a board sends, and a woken device reports to the page.
 */

/** What an I2C device is, from its block's `device` param. */
export const I2C_DEVICE_KINDS = {
  /** A device with 256 byte registers: a write sets the register pointer, then fills from it. */
  registers: 0,
  /** An SSD1306 OLED screen controller (#173). */
  ssd1306: 1,
  /** A VEML6070 UV sensor (#235): three addresses, see `veml6070.ts`. */
  veml6070: 6070,
  /** An MPR121-style capacitive touch controller (#242, `input-devices.ts`). */
  mpr121: 2,
  /** An INA219 current and voltage sensor (#240, `force-sensors.ts`). */
  ina219: 219,
  /** A MAX30102 heart-rate and SpO₂ sensor (#240, `force-sensors.ts`). */
  max30102: 30102,
  /** The #245 expanders, converters and EEPROM (`expanders.ts`, `EXPANDER_DEVICE`). */
  pcf8574: 85740,
  mcp23017: 23017,
  ads1115: 1115,
  mcp4725: 4725,
  eeprom24lc256: 24256,
  /** Motion and position sensors (#239, `motion-sensors.ts`). */
  mpu6050: 6050,
  adxl345: 345,
  qmc5883l: 5883,
  vl53l0x: 530,
  /** A DRV2605 haptic driver (#288, `big-actuators.ts`). */
  drv2605: 2605,
} as const;

/** SSD1306 commands followed by argument bytes, and how many. */
const SSD1306_ARGS: Readonly<Record<number, number>> = {
  0x20: 1,
  0x21: 2,
  0x22: 2,
  0x26: 6,
  0x27: 6,
  0x29: 5,
  0x2a: 5,
  0x81: 1,
  0x8d: 1,
  0xa3: 2,
  0xa8: 1,
  0xd3: 1,
  0xd5: 1,
  0xd9: 1,
  0xda: 1,
  0xdb: 1,
};

/** The pixels as base64, for a message to the page. */
export function frameToBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]!);
  return btoa(s);
}

export function frameFromBase64(text: string): Uint8Array {
  const s = atob(text);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/**
 * An I2C device on its SDA and SCL Nets, answering `address`. An SSD1306
 * keeps the last frame it was sent and shows it while it is switched on
 * (command 0xAF), inverted after 0xA7; a woken screen sends it to the page.
 */
export function i2cDevice(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const kind = params.device ?? I2C_DEVICE_KINDS.registers;
  // The newer panels (SSD1306 128×32, SH1106, LCD backpack, HT16K33) live in `panels.ts` (#229-#232).
  if ((Object.values(I2C_PANEL_KINDS) as number[]).includes(kind))
    return i2cPanel(params, element, bus);
  if (kind === I2C_DEVICE_KINDS.veml6070) return veml6070Device(element, bus);
  if (kind === I2C_DEVICE_KINDS.mpr121) return mpr121(params, element, bus);
  if (kind === I2C_DEVICE_KINDS.ina219) return ina219Device(params, element, bus);
  if (kind === I2C_DEVICE_KINDS.max30102) return max30102Device(params, element, bus);
  // The weather and air sensors (#238): kinds from ENVIRONMENT_DEVICE_KINDS.
  const environment = environmentI2cDevice(params, element, bus);
  if (environment) return environment;
  const expander = expanderDevice(kind, params, element, bus);
  if (expander) return expander;
  const motion = motionDevice(kind, params, element, bus);
  if (motion) return motion;
  if (kind === I2C_DEVICE_KINDS.drv2605) return drv2605(element, bus);
  const width = params.width ?? 128;
  const height = params.height ?? 64;
  const registers = new Uint8Array(256);
  let pointer = 0;
  const frame = new Uint8Array((width * height) / 8);
  let on = false;
  let inverted = false;
  let text = '';
  let changed = false;
  const component = element?.component ?? element?.id ?? '';

  const command = (bytes: readonly number[]) => {
    for (let i = 0; i < bytes.length; i++) {
      const c = bytes[i]!;
      if (c === 0xae) on = false;
      else if (c === 0xaf) on = true;
      else if (c === 0xa6) inverted = false;
      else if (c === 0xa7) inverted = true;
      i += SSD1306_ARGS[c] ?? 0;
    }
  };

  if (element && bus) {
    const sda = element.inputs.sda?.node;
    const scl = element.inputs.scl?.node;
    if (sda !== undefined && scl !== undefined) {
      bus.addDevice({
        block: element.id,
        component,
        sda,
        scl,
        gnd: element.gnd,
        address: () => params.address ?? 0x3c,
        write(bytes, _time, shown) {
          if (kind === I2C_DEVICE_KINDS.ssd1306) {
            const [control, ...rest] = bytes;
            // Control byte: 0x00 starts commands, 0x40 starts display data.
            if (control === 0x40) {
              frame.set(rest.slice(0, frame.length));
              if (shown !== undefined) text = shown;
            } else if (control === 0x00 || control === 0x80) {
              command(rest);
            }
            changed = true;
            return;
          }
          if (bytes.length === 0) return;
          pointer = bytes[0]! & 0xff;
          for (const b of bytes.slice(1)) registers[pointer++ & 0xff] = b & 0xff;
          pointer &= 0xff;
        },
        read(count) {
          const out: number[] = [];
          for (let i = 0; i < count; i++) out.push(registers[pointer++ & 0xff]!);
          pointer &= 0xff;
          return out;
        },
      });
    }
  }

  return {
    update(ctx, cause) {
      if (kind !== I2C_DEVICE_KINDS.ssd1306) return;
      if (cause.type === 'power') {
        // A screen powers up blank and switched off, as the real controller does.
        frame.fill(0);
        on = false;
        inverted = false;
        text = '';
        changed = true;
      }
      if (!changed) return;
      changed = false;
      ctx.message({
        type: 'screen',
        frame: frameToBase64(frame),
        width,
        height,
        on,
        inverted,
        text: on ? text : '',
      });
    },
    report(): Readonly<Record<string, number | boolean>> {
      if (kind !== I2C_DEVICE_KINDS.ssd1306) return {};
      let lit = 0;
      if (on) for (const b of frame) for (let v = b; v !== 0; v &= v - 1) lit++;
      return { screenOn: on, lit: inverted && on ? width * height - lit : lit };
    },
  };
}

/** A DHT sensor's real limits (#174): range, resolution and slowest read rate. */
export const DHT_MODELS = {
  11: { minTemperature: 0, maxTemperature: 50, minHumidity: 20, maxHumidity: 90, interval: 1 },
  22: { minTemperature: -40, maxTemperature: 80, minHumidity: 0, maxHumidity: 100, interval: 2 },
} as const;

/** A DHT11 or DHT22: answers the board on its DATA Net with its temperature and humidity Stimuli. */
export function dhtSensor(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Readonly<Record<string, StimulusValue>> = element?.stimuli ?? {};
  const model = params.model === 11 ? 11 : 22;
  const data = element?.inputs.data?.node;
  if (element && bus && data !== undefined) {
    bus.addDht({
      block: element.id,
      data,
      gnd: element.gnd,
      reading: (): DhtReading => ({
        model,
        temperature: Number(stimuli.temperature ?? 20),
        humidity: Number(stimuli.humidity ?? 50),
      }),
    });
  }
  return {
    update(ctx) {
      // The engine changes this object in place when a Stimulus moves.
      stimuli = ctx.stimuli;
    },
  };
}
