import type { DigitalBlockElement, StimulusValue } from '../model';
import type { BusHub } from './bus';
import type { LogicModel } from './logic';

/**
 * The digital side of the temperature and gas sensors (#238, ADR-0112):
 *
 * - **DS18B20**: a 1-Wire device on the bus hub (ADR-0063). It follows the
 *   line's time slots bit by bit as the real chip does: a reset, then a ROM
 *   command (read, match, skip or search, the last one bit by bit so several
 *   probes on one wire are found by their ROM codes), then a function command
 *   (convert T, read or write the scratchpad, copy, recall, read the power
 *   supply). Each probe's 64-bit ROM code comes from its Component id, so it
 *   stays the same from Run to Run and differs between probes.
 * - **MAX6675**: a read-only SPI device (ADR-0082): 16 bits out on SO while CS
 *   is LOW, the thermocouple's temperature in quarter degrees and the open
 *   thermocouple bit. A conversion takes 0.22 s and starts when CS goes HIGH.
 * - **MQ gas sensors' heater**: until the heater has warmed the sensing
 *   element, the reading is high, as a cold MQ sensor's is: AO is pulled up
 *   for the warm-up time after power-up, then let go to follow the gas.
 */

type Stimuli = Readonly<Record<string, StimulusValue>>;

const stimulusNumber = (stimuli: Stimuli, name: string, fallback: number) => {
  const v = stimuli[name];
  return typeof v === 'number' ? v : fallback;
};

// ---------------------------------------------------------------------------
// 1-Wire helpers
// ---------------------------------------------------------------------------

/** The Dallas/Maxim CRC-8 (x⁸ + x⁵ + x⁴ + 1) over `bytes`, as `OneWire::crc8` computes it. */
export function crc8(bytes: ArrayLike<number>, length = bytes.length): number {
  let crc = 0;
  for (let i = 0; i < length; i++) {
    let b = bytes[i]! & 0xff;
    for (let k = 0; k < 8; k++) {
      const mix = (crc ^ b) & 1;
      crc >>= 1;
      if (mix) crc ^= 0x8c;
      b >>= 1;
    }
  }
  return crc;
}

/** The DS18B20's family code, the first byte of its ROM code. */
export const DS18B20_FAMILY = 0x28;

/**
 * A DS18B20's 64-bit ROM code (8 bytes, family code first, CRC last) made
 * from `seed` (its Component id): a 48-bit serial number from two FNV-1a
 * hashes, so it is the same every Run and each probe has its own.
 */
export function romCode(seed: string): number[] {
  const fnv = (text: string, basis: number) => {
    let h = basis >>> 0;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h;
  };
  const a = fnv(seed, 0x811c9dc5);
  const b = fnv(`${seed}#`, 0x050c5d1f);
  const serial = [a & 0xff, (a >>> 8) & 0xff, (a >>> 16) & 0xff, (a >>> 24) & 0xff];
  serial.push(b & 0xff, (b >>> 8) & 0xff);
  const rom = [DS18B20_FAMILY, ...serial];
  rom.push(crc8(rom));
  return rom;
}

/** DS18B20 commands, timing and power-up values. */
export const DS18B20 = {
  readRom: 0x33,
  matchRom: 0x55,
  skipRom: 0xcc,
  searchRom: 0xf0,
  alarmSearch: 0xec,
  convertT: 0x44,
  readScratchpad: 0xbe,
  writeScratchpad: 0x4e,
  copyScratchpad: 0x48,
  recallE2: 0xb8,
  readPowerSupply: 0xb4,
  /** The temperature register at power-up: 85 °C, before any conversion. */
  powerUpRaw: 0x0550,
  /** The alarm limits and configuration held in EEPROM (12-bit resolution). */
  th: 0x4b,
  tl: 0x46,
  config: 0x7f,
  minTemperature: -55,
  maxTemperature: 125,
} as const;

/** How long a conversion takes at a resolution of 9–12 bits (s). */
export function ds18b20ConversionTime(bits: number): number {
  const b = Math.max(9, Math.min(12, Math.round(bits)));
  return 0.09375 * 2 ** (b - 9);
}

/** The resolution (9–12 bits) a configuration register gives. */
export const configBits = (config: number) => 9 + ((config >> 5) & 3);

/**
 * The temperature register for `celsius` at a resolution: sixteenths of a
 * degree as a 16-bit two's-complement number, the bits below the resolution
 * left at 0.
 */
export function ds18b20Raw(celsius: number, bits: number): number {
  const t = Math.max(DS18B20.minTemperature, Math.min(DS18B20.maxTemperature, celsius));
  const drop = 12 - Math.max(9, Math.min(12, bits));
  const raw = Math.round(t * 16) & ~((1 << drop) - 1);
  return raw & 0xffff;
}

/** One byte's bits, least significant first, as 1-Wire sends them. */
const bitsOf = (bytes: readonly number[]) =>
  bytes.flatMap((b) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (b >> k) & 1));

type Phase =
  'idle' | 'rom' | 'matchRom' | 'search' | 'function' | 'writeScratch' | 'status' | 'deselected';

/**
 * A DS18B20 (a waterproof probe, #238): answers the board's 1-Wire Pin
 * through the bus hub, message by message, with its temperature Stimulus.
 */
export function ds18b20Sensor(
  _params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  const rom = romCode(element?.component ?? element?.id ?? 'ds18b20');
  const romBits = bitsOf(rom);
  // EEPROM, and the scratchpad's copies of it.
  let eeprom = {
    th: DS18B20.th as number,
    tl: DS18B20.tl as number,
    config: DS18B20.config as number,
  };
  let th = eeprom.th;
  let tl = eeprom.tl;
  let config = eeprom.config;
  let raw: number = DS18B20.powerUpRaw;
  /** A conversion in progress: when it is done. */
  let convertUntil: number | null = null;

  let phase: Phase = 'idle';
  let rx = 0;
  let rxCount = 0;
  let received: number[] = [];
  let tx: number[] = [];
  let searchIndex = 0;
  let searchStep = 0;

  const celsius = () => stimulusNumber(stimuli, 'temperature', 25);

  /** A finished conversion puts its result in the temperature register. */
  const latch = (time: number) => {
    if (convertUntil !== null && time >= convertUntil - 1e-12) {
      raw = ds18b20Raw(celsius(), configBits(config));
      convertUntil = null;
    }
  };

  const scratchpad = (): number[] => {
    const bytes = [raw & 0xff, (raw >> 8) & 0xff, th, tl, config, 0xff, 0x0c, 0x10];
    bytes.push(crc8(bytes));
    return bytes;
  };

  /** Whether the temperature is outside its alarm limits (for ALARM SEARCH). */
  const alarm = () => {
    const t = ((raw << 16) >> 16) >> 4;
    const signed = (b: number) => (b << 24) >> 24;
    return t >= signed(th) || t <= signed(tl);
  };

  const onByte = (b: number, time: number) => {
    switch (phase) {
      case 'rom':
        if (b === DS18B20.readRom) {
          tx = [...romBits];
          phase = 'function';
        } else if (b === DS18B20.matchRom) {
          received = [];
          phase = 'matchRom';
        } else if (b === DS18B20.skipRom) {
          phase = 'function';
        } else if (b === DS18B20.searchRom || (b === DS18B20.alarmSearch && alarm())) {
          searchIndex = 0;
          searchStep = 0;
          phase = 'search';
        } else {
          phase = 'deselected';
        }
        return;
      case 'matchRom':
        received.push(b);
        if (received.length === 8)
          phase = received.every((x, i) => x === rom[i]) ? 'function' : 'deselected';
        return;
      case 'function':
        latch(time);
        if (b === DS18B20.convertT) {
          convertUntil = time + ds18b20ConversionTime(configBits(config));
          phase = 'status';
        } else if (b === DS18B20.readScratchpad) {
          tx = bitsOf(scratchpad());
          phase = 'deselected';
        } else if (b === DS18B20.writeScratchpad) {
          received = [];
          phase = 'writeScratch';
        } else if (b === DS18B20.copyScratchpad) {
          eeprom = { th, tl, config };
          phase = 'deselected';
        } else if (b === DS18B20.recallE2) {
          th = eeprom.th;
          tl = eeprom.tl;
          config = eeprom.config;
          phase = 'deselected';
        } else if (b === DS18B20.readPowerSupply) {
          // Powered from VDD: it answers 1 (a parasite-powered one pulls the slot low).
          tx = [1];
          phase = 'deselected';
        } else {
          phase = 'deselected';
        }
        return;
      case 'writeScratch':
        received.push(b);
        if (received.length === 3) {
          th = received[0]!;
          tl = received[1]!;
          // Only the resolution bits (R1, R0) can be written; the rest read 1 or 0 as fixed.
          config = (received[2]! & 0x60) | 0x1f;
          phase = 'deselected';
        }
        return;
      default:
        return;
    }
  };

  const dq = element?.inputs.dq?.node;
  if (element && bus && dq !== undefined) {
    bus.addOneWire({
      block: element.id,
      component: element.component ?? element.id,
      dq,
      gnd: element.gnd,
      reset(time) {
        latch(time);
        phase = 'rom';
        rx = 0;
        rxCount = 0;
        received = [];
        tx = [];
      },
      writeBit(bit, time) {
        if (phase === 'idle' || phase === 'deselected') return;
        if (phase === 'search') {
          if (searchStep !== 2) return;
          if (bit !== romBits[searchIndex]) {
            phase = 'deselected';
            return;
          }
          searchIndex += 1;
          searchStep = 0;
          if (searchIndex === 64) phase = 'function';
          return;
        }
        rx |= (bit & 1) << rxCount;
        rxCount += 1;
        if (rxCount === 8) {
          const b = rx;
          rx = 0;
          rxCount = 0;
          onByte(b, time);
        }
      },
      readBit(time) {
        if (tx.length > 0) return tx.shift()!;
        if (phase === 'search') {
          const bit = romBits[searchIndex]!;
          if (searchStep === 0) {
            searchStep = 1;
            return bit;
          }
          if (searchStep === 1) {
            searchStep = 2;
            return bit ^ 1;
          }
          return 1;
        }
        // After CONVERT T, read slots say 0 until the conversion is done.
        if (phase === 'status') {
          latch(time);
          return convertUntil === null ? 1 : 0;
        }
        return 1;
      },
    });
  }

  return {
    update(ctx, cause) {
      // The engine changes this object in place when a Stimulus moves.
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        eeprom = { th: DS18B20.th, tl: DS18B20.tl, config: DS18B20.config };
        th = eeprom.th;
        tl = eeprom.tl;
        config = eeprom.config;
        raw = DS18B20.powerUpRaw;
        convertUntil = null;
        phase = 'idle';
        tx = [];
      }
    },
    report() {
      return {
        temperature: celsius(),
        resolution: configBits(config),
        converting: convertUntil !== null,
      };
    },
  };
}

// ---------------------------------------------------------------------------
// MAX6675
// ---------------------------------------------------------------------------

export const MAX6675 = {
  /** One conversion (s): the datasheet's 0.22 s maximum. */
  conversionTime: 0.22,
  /** Quarter degrees, 12 bits: 0 to 1023.75 °C. */
  resolution: 0.25,
  maxCode: 4095,
  /** D2: high while the thermocouple input is open. */
  openBit: 0x04,
} as const;

/** The 16 bits a MAX6675 sends for a thermocouple at `celsius` (D14–D3), or open (D2). */
export function max6675Word(celsius: number, open: boolean): number {
  const code = Math.max(0, Math.min(MAX6675.maxCode, Math.round(celsius / MAX6675.resolution)));
  return (code << 3) | (open ? MAX6675.openBit : 0);
}

/**
 * A MAX6675 thermocouple amplifier with its K-type probe: a read-only SPI
 * device on its SCK, CS and SO Nets. Reading during a conversion gives the
 * last result and starts the conversion again, as the real chip does.
 */
export function max6675Sensor(
  _params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  let stimuli: Stimuli = element?.stimuli ?? {};
  let word = 0;
  let convertFrom = 0;
  const latch = (time: number) => {
    if (time - convertFrom >= MAX6675.conversionTime - 1e-12)
      word = max6675Word(stimulusNumber(stimuli, 'temperature', 25), stimuli.probeOpen === true);
  };
  const node = (input: string) => element?.inputs[input]?.node;
  const sck = node('sck');
  const so = node('so');
  const cs = node('cs');
  if (element && bus && sck !== undefined && so !== undefined) {
    bus.addSpiDevice({
      block: element.id,
      component: element.component ?? element.id,
      sck,
      mosi: `${element.id}#nomosi`,
      miso: so,
      ...(cs !== undefined && { cs }),
      gnd: element.gnd,
      readOnly: true,
      // SO changes on SCK's falling edge and is read on the rising one.
      modes: [0, 1],
      transfer(bytes, time) {
        latch(time);
        const reply = Array.from({ length: bytes.length }, (_, i) =>
          i === 0 ? (word >> 8) & 0xff : i === 1 ? word & 0xff : 0,
        );
        // CS going HIGH again starts the next conversion.
        convertFrom = time;
        return reply;
      },
    });
  }
  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'power') {
        word = 0;
        convertFrom = ctx.time;
      }
    },
    report() {
      return { temperature: stimulusNumber(stimuli, 'temperature', 25) };
    },
  };
}

// ---------------------------------------------------------------------------
// MQ gas sensor heater
// ---------------------------------------------------------------------------

/**
 * An MQ sensor's heater (#238): for `params.warmup` seconds after power-up
 * the cold element reads high, so AO is pulled up; then AO is let go to
 * follow the gas through the sensing element and the load resistor.
 */
export function gasHeater(params: Readonly<Record<string, number>>): LogicModel {
  const warmup = params.warmup ?? 20;
  let warmAt: number | null = null;
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        warmAt = ctx.time + warmup;
        ctx.set('ao', 'high');
        ctx.wake(warmAt, 'warm');
        return;
      }
      if (cause.type === 'wake' && warmAt !== null && ctx.time >= warmAt - 1e-9) {
        ctx.set('ao', 'float');
      }
    },
    report(time) {
      return { warm: warmAt !== null && time >= warmAt - 1e-9 };
    },
  };
}
