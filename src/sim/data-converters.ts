import type { DigitalBlockElement } from '../model';
import type { BusHub } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * Data converters and memory chips (#277, ADR-0082, ADR-0100).
 *
 * - **MCP3008**: an 8-channel 10-bit ADC on SPI. It is simulated bit by bit
 *   within each SPI message, as the datasheet's serial protocol has it: it
 *   waits for a start bit, reads SGL/DIFF and the channel, samples, sends a
 *   null bit and then the 10 bits, MSB first. So a Program's three bytes work
 *   however they line the start bit up (gpiozero and the MicroPython driver
 *   send `01 80 00`, Adafruit's library `C0 00 00`).
 * - **MCP4131**: a 7-bit digital potentiometer (129 wiper positions) on SPI.
 *   Its two halves of track are resistances the logic sets (`analog`), so
 *   the Circuit sees the real divider.
 * - **23LC1024**: 128 KB of SPI SRAM, with its READ, WRITE, RDMR and WRMR
 *   commands and byte, page and sequential modes. HOLD must be HIGH.
 * - **ADC0804**: an 8-bit parallel ADC: WR starts a conversion, INTR goes
 *   LOW when it's done, and RD puts the result on DB0–DB7.
 * - **DAC0808**: an 8-bit multiplying DAC: IOUT sinks the reference current
 *   (into VREF+) times the code on A1–A8 (A1 the MSB) over 256.
 *
 * A message that spans several `SPI.transfer` calls carries on until the
 * board drives CS HIGH (`SpiDevice.deselect`), as on the real chips.
 */

type Params = Readonly<Record<string, number>>;

/** The SPI device kinds (the `device` param of a `spiDevice` block) this file models. */
export const DATA_SPI_KINDS = { mcp3008: 101, mcp4131: 102, sram23lc1024: 103 } as const;

export const isDataSpiKind = (kind: number | undefined): boolean =>
  kind === DATA_SPI_KINDS.mcp3008 ||
  kind === DATA_SPI_KINDS.mcp4131 ||
  kind === DATA_SPI_KINDS.sram23lc1024;

// ---- MCP3008 --------------------------------------------------------------------------

/** The MCP3008's 10-bit code for an input voltage against VREF (V). */
export function mcp3008Code(volts: number, vref: number): number {
  if (vref <= 0.01) return volts > 0 ? 1023 : 0;
  return Math.max(0, Math.min(1023, Math.floor((1024 * volts) / vref)));
}

/**
 * The MCP3008's serial protocol, bit by bit: after the start bit come SGL/DIFF
 * and D2–D0; the next clock samples, then a null bit, B9…B0, and (if the
 * clock keeps going) B1…B9 again LSB first, then zeros.
 */
export class Mcp3008 {
  readonly #convert: (single: boolean, channel: number) => number;
  #started = false;
  #clocks = 0;
  #config = 0;
  #out: number[] = [];
  /** The last conversion (0–1023), for the Bench's readout. */
  last = 0;

  /** `convert(single, channel)` gives the 10-bit code. */
  constructor(convert: (single: boolean, channel: number) => number) {
    this.#convert = convert;
  }

  /** CS went HIGH: wait for a start bit again. */
  deselect(): void {
    this.#started = false;
    this.#clocks = 0;
    this.#config = 0;
    this.#out = [];
  }

  transfer(bytes: ArrayLike<number>): number[] {
    const reply: number[] = [];
    for (let i = 0; i < bytes.length; i++) {
      let out = 0;
      for (let bit = 7; bit >= 0; bit--) out |= this.#clock((bytes[i]! >> bit) & 1) << bit;
      reply.push(out);
    }
    return reply;
  }

  /** One clock: the bit in on DIN, and the bit the device has on DOUT for it. */
  #clock(din: number): number {
    if (!this.#started) {
      if (din === 1) this.#started = true;
      return 0;
    }
    this.#clocks += 1;
    const n = this.#clocks;
    if (n <= 4) {
      this.#config = (this.#config << 1) | din;
      if (n === 4) {
        const single = (this.#config & 0x8) !== 0;
        const value = this.#convert(single, this.#config & 0x7);
        this.last = value;
        const msb = Array.from({ length: 10 }, (_, k) => (value >> (9 - k)) & 1);
        const lsb = Array.from({ length: 9 }, (_, k) => (value >> (k + 1)) & 1);
        // The sample clock (DOUT still high-impedance, read as 0), the null bit, then the data.
        this.#out = [0, 0, ...msb, ...lsb];
      }
      return 0;
    }
    return this.#out[n - 5] ?? 0;
  }
}

/** The inputs a differential reading takes: [IN+, IN−] for D2–D0. */
export function mcp3008Pair(code: number): [number, number] {
  const base = (code >> 1) * 2;
  return code & 1 ? [base + 1, base] : [base, base + 1];
}

// ---- MCP4131 --------------------------------------------------------------------------

/** The MCP4131's wiper positions: 0 (W at B) to 128 (W at A). */
export const MCP4131_STEPS = 128;
/** Its wiper resistance (Ω), typical. */
export const MCP4131_WIPER = 75;
/** Where the wiper is at power-up: mid-scale. */
export const MCP4131_POWER_ON = 64;

/**
 * The MCP4131's SPI commands: a command byte AAAA CC DD, address 0 for the
 * wiper. Write (CC = 00) takes the next byte too (DD and it are the 10-bit
 * value); increment (01) and decrement (10) are one byte; read (11) takes two.
 */
export class Mcp4131 {
  wiper = MCP4131_POWER_ON;
  #pending: number | null = null;

  reset(): void {
    this.wiper = MCP4131_POWER_ON;
    this.#pending = null;
  }

  deselect(): void {
    this.#pending = null;
  }

  /** The bytes of a message; true when the wiper moved. */
  transfer(bytes: ArrayLike<number>): boolean {
    const before = this.wiper;
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i]! & 0xff;
      if (this.#pending !== null) {
        const command = this.#pending;
        this.#pending = null;
        if ((command & 0x0c) === 0 && command >> 4 === 0) {
          this.wiper = Math.min(MCP4131_STEPS, ((command & 0x03) << 8) | b);
        }
        continue;
      }
      const address = b >> 4;
      const op = (b >> 2) & 3;
      if (op === 0 || op === 3) this.#pending = b;
      else if (address === 0 && op === 1) this.wiper = Math.min(MCP4131_STEPS, this.wiper + 1);
      else if (address === 0 && op === 2) this.wiper = Math.max(0, this.wiper - 1);
    }
    return this.wiper !== before;
  }

  /** The two halves of the track (Ω): A to W and W to B, each with the wiper's resistance. */
  resistances(track: number): { aw: number; wb: number } {
    const n = this.wiper;
    return {
      aw: (track * (MCP4131_STEPS - n)) / MCP4131_STEPS + MCP4131_WIPER,
      wb: (track * n) / MCP4131_STEPS + MCP4131_WIPER,
    };
  }
}

// ---- 23LC1024 -------------------------------------------------------------------------

export const SRAM_SIZE = 0x20000;
export const SRAM = {
  read: 0x03,
  write: 0x02,
  readMode: 0x05,
  writeMode: 0x01,
  /** The mode register's top two bits: byte, page or sequential (the power-up mode). */
  byteMode: 0x00,
  pageMode: 0x80,
  sequentialMode: 0x40,
  pageSize: 32,
} as const;

/** A 23LC1024's memory and the command it is in the middle of. */
export class Sram23lc1024 {
  memory = new Uint8Array(SRAM_SIZE);
  mode: number = SRAM.sequentialMode;
  #command: number | null = null;
  #addressBytes = 0;
  #address = 0;
  #dataBytes = 0;

  /** Power-up: the memory is lost and the mode is sequential again. */
  reset(): void {
    this.memory = new Uint8Array(SRAM_SIZE);
    this.mode = SRAM.sequentialMode;
    this.deselect();
  }

  deselect(): void {
    this.#command = null;
    this.#addressBytes = 0;
    this.#address = 0;
    this.#dataBytes = 0;
  }

  transfer(bytes: ArrayLike<number>): number[] {
    return Array.from(bytes, (b) => this.#byte(b & 0xff));
  }

  #byte(b: number): number {
    if (this.#command === null) {
      this.#command = b;
      return 0;
    }
    const c = this.#command;
    if (c === SRAM.writeMode) {
      if (this.#dataBytes++ === 0) this.mode = b & 0xc0;
      return 0;
    }
    if (c === SRAM.readMode) return this.mode;
    if (c !== SRAM.read && c !== SRAM.write) return 0;
    if (this.#addressBytes < 3) {
      this.#address = ((this.#address << 8) | b) & (SRAM_SIZE - 1);
      this.#addressBytes += 1;
      return 0;
    }
    // In byte mode only the first data byte counts.
    if ((this.mode & 0xc0) === SRAM.byteMode && this.#dataBytes > 0) return 0;
    const at = this.#address;
    this.#dataBytes += 1;
    const page = (this.mode & 0xc0) === SRAM.pageMode;
    this.#address = page
      ? (at & ~(SRAM.pageSize - 1)) | ((at + 1) & (SRAM.pageSize - 1))
      : (at + 1) & (SRAM_SIZE - 1);
    if (c === SRAM.read) return this.memory[at]!;
    this.memory[at] = b;
    return 0;
  }
}

// ---- The SPI chips as digital blocks --------------------------------------------------

/**
 * The MCP3008, MCP4131 and 23LC1024 as `spiDevice` blocks: each joins the
 * Run's SPI bus on its SCK, MOSI (DIN, SI, SDI), MISO (DOUT, SO) and CS Nets.
 */
export function dataSpiDevice(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const kind = params.device;
  const net = (input: string) => element?.inputs[input]?.node;
  const sck = net('sck');
  const mosi = net('mosi');
  const miso = net('miso');
  const cs = net('cs');
  const hold = net('hold');
  const gnd = element?.gnd ?? '';
  const volts = (input: string) => {
    const n = net(input);
    return n === undefined || !bus ? 0 : bus.voltage(n) - bus.voltage(gnd);
  };

  const adc =
    kind === DATA_SPI_KINDS.mcp3008
      ? new Mcp3008((single, channel) => {
          const vref = volts('vref');
          if (single) return mcp3008Code(volts(`ch${channel}`), vref);
          const [plus, minus] = mcp3008Pair(channel);
          return mcp3008Code(volts(`ch${plus}`) - volts(`ch${minus}`), vref);
        })
      : null;
  const pot = kind === DATA_SPI_KINDS.mcp4131 ? new Mcp4131() : null;
  const sram = kind === DATA_SPI_KINDS.sram23lc1024 ? new Sram23lc1024() : null;
  /** Whether HOLD was LOW at the last message, so the 23LC1024 ignored it. */
  let held = false;
  /**
   * Whether the chip has been powered before. A board's program runs a little
   * ahead of the solver, so its first messages can arrive before the first
   * power-up is seen: only a power-up after losing power clears the chip.
   */
  let poweredBefore = false;

  if (element && bus && sck !== undefined && mosi !== undefined) {
    bus.addSpiDevice({
      block: element.id,
      component: element.component ?? element.id,
      sck,
      mosi,
      ...(miso !== undefined && { miso }),
      ...(cs !== undefined && { cs }),
      gnd: element.gnd,
      // Each takes SPI mode 0 and mode 3 (the clock idling LOW or HIGH).
      modes: [0, 3],
      transfer(bytes, _time, level) {
        const none = () => Array.from({ length: bytes.length }, () => 0);
        if (adc) return adc.transfer(bytes);
        if (pot) {
          pot.transfer(bytes);
          return none();
        }
        if (sram) {
          // HOLD LOW pauses the chip: it ignores the clock.
          // HOLD is HIGH when the board drives it HIGH or it sits near the chip's supply.
          held =
            hold !== undefined &&
            !level(hold) &&
            volts('hold') < 0.7 * (bus.voltage(element.vcc) - bus.voltage(gnd));
          return held ? none() : sram.transfer(bytes);
        }
        return none();
      },
      deselect() {
        adc?.deselect();
        pot?.deselect();
        sram?.deselect();
      },
    });
  }

  const setTrack = (ctx: LogicContext) => {
    if (!pot) return;
    const { aw, wb } = pot.resistances(ctx.params.resistance ?? 10_000);
    ctx.analog?.('aw', aw);
    ctx.analog?.('wb', wb);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        if (poweredBefore) {
          adc?.deselect();
          pot?.reset();
          sram?.reset();
          held = false;
        }
        poweredBefore = true;
        setTrack(ctx);
        return;
      }
      // The bus wakes the block after each message: the wiper may have moved.
      if (cause.type === 'params' || (cause.type === 'wake' && cause.tag === 'spi')) setTrack(ctx);
    },
    report(): Readonly<Record<string, number | boolean>> {
      if (adc) return { reading: adc.last };
      if (pot) return { wiper: pot.wiper };
      return { held };
    },
  };
}

// ---- ADC0804 --------------------------------------------------------------------------

/** The ADC0804's conversion time with its usual RC clock (640 kHz): about 66 clocks (s). */
export const ADC0804_CONVERSION_TIME = 100e-6;

/** The ADC0804's code for VIN(+) − VIN(−) over the span (2 × VREF/2) (V). */
export function adc0804Code(volts: number, span: number): number {
  if (span <= 0.01) return volts > 0 ? 255 : 0;
  return Math.max(0, Math.min(255, Math.round((255 * volts) / span)));
}

const DATA_BITS = ['db0', 'db1', 'db2', 'db3', 'db4', 'db5', 'db6', 'db7'] as const;

/**
 * The ADC0804's handshake: CS and WR LOW resets it (INTR HIGH); WR going HIGH
 * starts a conversion, and INTR goes LOW when the result is ready. CS and RD
 * LOW put the result on DB0–DB7 (they float otherwise) and set INTR HIGH.
 * With WR tied to INTR and CS and RD to ground it runs free.
 */
export function adc0804(params: Params): LogicModel {
  let code = 0;
  let generation = 0;
  const conversionTime = params.conversionTime ?? ADC0804_CONVERSION_TIME;
  const fell = (ctx: LogicContext, input: string) =>
    ctx.previous[input] === true && ctx.inputs[input] === false;
  const rose = (ctx: LogicContext, input: string) =>
    ctx.previous[input] === false && ctx.inputs[input] === true;

  const outputs = (ctx: LogicContext) => {
    const reading = !(ctx.inputs.cs ?? false) && !(ctx.inputs.rd ?? false);
    DATA_BITS.forEach((bit, i) => {
      if (reading) ctx.drive(bit, ((code >> i) & 1) === 1);
      else ctx.release(bit);
    });
  };

  return {
    update(ctx, cause) {
      const selected = !(ctx.inputs.cs ?? false);
      if (cause.type === 'power') {
        generation += 1;
        code = 0;
        ctx.drive('intr', true);
        outputs(ctx);
        return;
      }
      if (cause.type === 'wake') {
        if (cause.tag !== `convert:${generation}`) return;
        const span = 2 * ctx.voltage('vref2');
        code = adc0804Code(ctx.voltage('vinp') - ctx.voltage('vinm'), span);
        ctx.drive('intr', false);
        outputs(ctx);
        return;
      }
      if (cause.type !== 'inputs') return;
      if (selected && fell(ctx, 'wr')) {
        // A new start aborts a conversion under way.
        generation += 1;
        ctx.drive('intr', true);
      }
      if (selected && rose(ctx, 'wr')) {
        generation += 1;
        ctx.drive('intr', true);
        ctx.wake(ctx.time + conversionTime, `convert:${generation}`);
      }
      if (selected && fell(ctx, 'rd')) ctx.drive('intr', true);
      outputs(ctx);
    },
    report() {
      return { reading: code };
    },
  };
}

// ---- DAC0808 --------------------------------------------------------------------------

/** The small sense resistance standing in for the reference amplifier's input (Ω). */
export const DAC0808_SENSE = 1;

/** IOUT (A) for a reference current (A) and an 8-bit code. */
export function dac0808Current(reference: number, code: number): number {
  return (Math.max(0, reference) * (code & 0xff)) / 256;
}

const DAC_INPUTS = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8'] as const;

/**
 * The DAC0808: the code on A1 (MSB) to A8 (LSB) sets how much of the
 * reference current IOUT sinks. The reference current is what flows into
 * VREF+ through its resistor; it is measured across a small sense
 * resistance to GND, so it follows the Circuit. A change in it is caught
 * within a millisecond or so.
 */
export function dac0808(params: Params): LogicModel {
  let code = 0;
  let lastReference = 0;
  const sense = params.sense ?? DAC0808_SENSE;
  const set = (ctx: LogicContext) => {
    code = DAC_INPUTS.reduce((v, input, i) => v | ((ctx.inputs[input] ? 1 : 0) << (7 - i)), 0);
    const reference = ctx.voltage('vrefp') / sense;
    ctx.analog?.('iout', dac0808Current(reference, code));
    // Follow a reference that is still settling (a supply coming up), then stop.
    if (Math.abs(reference - lastReference) > 0.005 * Math.max(Math.abs(reference), 1e-6))
      ctx.wake(ctx.time + 1e-3, 'reference');
    lastReference = reference;
  };
  return {
    update(ctx) {
      set(ctx);
    },
    report() {
      return { code };
    },
  };
}
