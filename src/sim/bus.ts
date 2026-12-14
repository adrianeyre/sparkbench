import { CanBus } from './can';
import { I2sBus } from './i2s';
import { IrAir } from './ir';
import { DEFAULT_RUN_CLOCK, type RunClock } from './run-clock';
import { Rs485Bus } from './rs485';
import { RadioAir } from './radio';
import { LaserBeams } from './laser';

/**
 * Buses between boards and devices, message by message (ADR-0063), and the
 * pretend network (ADR-0064). One hub belongs to each Run: it starts empty and
 * is gone at Reset, with everything posted to the pretend server.
 *
 * - **UART** (#171): a board's serial port sends whole strings of bytes. They
 *   reach every other port whose RX is on the sender's TX Net, if the grounds
 *   are common, both ports are begun at the same baud rate, the receiver's RX
 *   isn't damaged, and the TX line's level reads HIGH at the receiver. Each
 *   byte takes 10 bits' time to arrive.
 * - **I2C** (#172): a controller's transaction to a 7-bit address reaches the
 *   devices on its SDA and SCL Nets with a common ground. Both lines must idle
 *   HIGH (pull-ups present), or the transaction fails.
 * - **One-wire sensors** (#174): a DHT sensor answers the board whose Pin is on
 *   its DATA Net.
 * - **1-Wire** (#238): a reset, then ROM and function commands bit by bit
 *   in time slots, all within one call. Every powered device on the
 *   controller's DQ Net with a common ground takes part, and what they send
 *   back is ANDed, as on the real open-drain line. DQ must idle HIGH (a pull-up).
 * - **SPI** (#221, ADR-0082): one transaction is the bytes sent while a
 *   device's chip select is LOW. Every powered device whose CS is LOW and
 *   whose SCK, MOSI and ground share the controller's Nets takes it; its
 *   reply comes back when its MISO is on the controller's MISO Net.
 * - **1-Wire** (#238, ADR-0103): resets, ROM commands, searches and
 *   function commands to DS18B20s on a board Pin's Net (`one-wire.ts`).
 * - **Addressable-LED line** (#221, ADR-0082): one `show()` sends a frame of
 *   colours down DIN. Each LED chain takes its colours and passes the rest on
 *   through DOUT to the chain whose DIN is on that Net.
 * - **Network** (#179): `WiFi` joins a pretend network, and HTTP requests go to
 *   a pretend server that keeps the last body posted to each path.
 * - **RS-485, CAN and I2S** (#270, ADR-0100): `rs485`, `can` and `i2s`, each in
 *   its own file (`rs485.ts`, `can.ts`, `i2s.ts`) with its device-side API
 *   documented at the top. Their frames are traced like SPI's, and RS-485 and
 *   CAN frames are listed in the Network monitor (`takeFrames`); I2S audio
 *   to an amplifier goes to the page's one audio context (`takeAudio`).
 * - **Radio links** (#223, ADR-0084): `radio` carries messages between radio
 *   Components whose Settings match (`radio.ts`).
 *
 * Every lookup is by Net (the solver's Node names), never by which Hole a
 * Wire is in. Voltages come from the solver's latest accepted solution.
 */

/** What the solver gives the hub. */
export interface BusEnvironment {
  /** A Node's voltage (V) in the latest accepted solution; 0 for an unknown Node. */
  voltage(node: string): number;
  /** Whether a digital block (by id) is powered now. */
  powered(block: string): boolean;
  /** Wakes a digital block (by id) at `time` with `tag`, as `LogicContext.wake` does. */
  wake(block: string, time: number, tag: string): void;
  /**
   * The Nets joined to `net` by a small series resistor (up to 1 kΩ), as the
   * resistor guides put in an LED data wire (#233): the data passes through it.
   */
  seriesNets?(net: string): readonly string[];
  /**
   * The resistance (Ω) of the resistors wired straight between two Nets, in
   * parallel, or Infinity when there are none: an RS-485 or CAN bus's
   * terminators (#270).
   */
  resistanceBetween?(a: string, b: string): number;
  /** The Net a digital block's output (by block id and output name) drives, for bus traces (#249). */
  outputNet?(block: string, output: string): string | undefined;
  /** The wall-clock time the Run started at (#241); `DEFAULT_RUN_CLOCK` when not given. */
  readonly clock?: RunClock;
}

/** A serial port on a board, as the hub sees it. */
export interface UartPort {
  readonly block: string;
  readonly component: string;
  /** 0 for `Serial`, 1 for `Serial1` … */
  readonly port: number;
  /** TX and RX Nets, and the board's ground Net. */
  readonly tx: string;
  readonly rx: string;
  readonly gnd: string;
  /** The voltage the receiver reads as HIGH (V), from its Logic voltage and threshold. */
  readonly highAt: number;
  /** The baud rate after `begin`, or null before. */
  baud(): number | null;
  /** Whether the RX Pin was damaged (#164): it reads noise, not bytes. */
  rxDamaged(): boolean;
  /** Bytes arriving at `time`. */
  receive(text: string, time: number): void;
  /**
   * A transceiver's input (#270): it takes whole messages at whatever baud
   * rate they come at, instead of byte by byte, and passes them on.
   */
  relay?(text: string, time: number, baud: number): void;
  /**
   * A module's port (an HC-05, a DFPlayer, #247), not a board's: a Python
   * board's UART, which talks to other boards by message, reaches these
   * through the hub too (`send(…, devicesOnly)`).
   */
  readonly device?: boolean;
  /**
   * #241: a Python board's port takes bytes from the hub only from modules'
   * ports (the GPS's NMEA): another board's bytes reach it by message (ADR-0063).
   */
  readonly devicesOnly?: boolean;
}

/** Why bytes or a transaction didn't get through, for Diagnoses. */
export type BusLoss = 'noCommonGround' | 'baudMismatch' | 'notBegun' | 'level' | 'damaged';

/** An I2C device on the bus: a screen, a sensor, a test device. */
export interface I2cDevice {
  readonly block: string;
  readonly component: string;
  readonly sda: string;
  readonly scl: string;
  readonly gnd: string;
  /** The 7-bit address it answers. */
  address(): number;
  /** A write transaction's bytes (after the address), at `time`. `text` is what a screen was sent to show. */
  write(bytes: readonly number[], time: number, text?: string): void;
  /** A read transaction: up to `count` bytes. */
  read(count: number, time: number): number[];
  /**
   * Busy with a write cycle at `time` (an EEPROM, #245): it doesn't answer its
   * address, as the chip doesn't, but it isn't missing either.
   */
  busy?(time: number): boolean;
}

/** An I2C controller (a board's `Wire`). */
export interface I2cController {
  readonly block: string;
  readonly sda: string;
  readonly scl: string;
  readonly gnd: string;
  /** The voltage that reads as HIGH (V). */
  readonly highAt: number;
}

/**
 * How an I2C transaction ended, as `Wire.endTransmission()` reports it:
 * 0 sent, 2 no device answered its address, 4 another error (the lines
 * aren't pulled up).
 */
export type I2cResult = 0 | 2 | 4;

/** What went wrong on a controller's last transactions, for Diagnoses. */
export interface I2cProblems {
  /** Addresses that no device answered. */
  readonly missing: Set<number>;
  /** SDA and SCL don't both idle HIGH. */
  noPullups: boolean;
  /** A device is on the bus with SDA and SCL swapped. */
  swapped: boolean;
  /** Two devices answered one address. */
  duplicate: boolean;
}

/** A DHT sensor's reading as the hub hands it to a board's library. */
export interface DhtReading {
  /** 11 or 22. */
  readonly model: number;
  readonly temperature: number;
  readonly humidity: number;
}

export interface DhtSensor {
  readonly block: string;
  readonly data: string;
  readonly gnd: string;
  reading(): DhtReading;
}

/** One HTTP request to the pretend server, as the Network monitor lists it. */
export interface NetworkRequest {
  readonly time: number;
  readonly component: string;
  readonly method: 'GET' | 'POST';
  /** The URL's path and query, e.g. `/weather`. */
  readonly path: string;
  readonly body: string;
  readonly status: number;
  /** What the server sent back. */
  readonly response: string;
}

/** How long joining the pretend network takes (s). */
export const WIFI_JOIN_TIME = 2;
/** How long an HTTP request to the pretend server takes (s). */
export const HTTP_LATENCY = 0.05;

/** The path (with any query) of a URL: `http://host/weather?x=1` → `/weather?x=1`. */
export function urlPath(url: string): string {
  const match = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]*([^#]*)/i.exec(url.trim());
  const rest = match ? match[1]! : url.trim();
  if (rest === '') return '/';
  return rest.startsWith('/') ? rest : `/${rest}`;
}

const withoutQuery = (path: string) => path.replace(/[?#].*$/, '') || '/';

// ---- SPI and addressable LEDs (ADR-0082) -----------------------------------------

/** SPI mode: clock polarity × 2 + clock phase. */
export type SpiMode = 0 | 1 | 2 | 3;

/** How a controller clocks a transaction: `SPISettings` in C, `SPI(polarity=, phase=)` in Python. */
export interface SpiSettings {
  readonly mode: SpiMode;
  readonly msbFirst: boolean;
  /** Clock rate (Hz), for the idealised waveform. */
  readonly clock: number;
}

/** A device on an SPI bus: a screen, an LED matrix driver, a touch controller. */
export interface SpiDevice {
  readonly block: string;
  readonly component: string;
  readonly sck: string;
  readonly mosi: string;
  /** Its MISO (data out) Net, if it has one. */
  readonly miso?: string;
  /** Its chip select Net; a device with no CS Pin is always selected. */
  readonly cs?: string;
  /** #284: chip select is active HIGH (the ST7920's RS in serial mode). */
  readonly csActiveHigh?: boolean;
  readonly gnd: string;
  /**
   * A device with no data input (the MAX6675 thermocouple amplifier, #238):
   * it is on the bus by its MISO (SO) Net, whatever MOSI carries, and `mosi`
   * is unused.
   */
  readonly readOnly?: boolean;
  /** The modes it reads data in (most take only mode 0). */
  readonly modes: readonly SpiMode[];
  /**
   * A transaction's bytes at `time`, already in the device's bit order; it
   * gives one reply byte per byte sent. `level` says whether a Net is HIGH
   * (a screen's DC line picks commands or data). `text` is what a screen was
   * sent to show, for Step checks (#253), as I2C carries it.
   */
  transfer(
    bytes: ArrayLike<number>,
    time: number,
    level: (net: string) => boolean,
    text?: string,
  ): number[];
  /**
   * A daisy chain (MAX7219): the Net of its DOUT, and the bytes it shifts out
   * there, which reach the next device whose DIN is on that Net.
   */
  readonly dout?: string;
  passOn?(bytes: ArrayLike<number>): number[];
  /**
   * #277: its CS went HIGH, ending the transaction. A device whose messages
   * span several `transfer` calls (a Program's `SPI.transfer` byte by byte)
   * starts afresh at the next one: an ADC waits for a start bit again, a
   * memory for a command.
   */
  deselect?(): void;
}

/** A TM1637-style display on its own two-wire line (CLK, DIO), message by message (#232). */
export interface TwoWireDevice {
  readonly block: string;
  readonly clk: string;
  readonly dio: string;
  readonly gnd: string;
  /** One start…stop message's bytes. */
  message(bytes: readonly number[]): void;
}

/** Why two-wire messages were lost. */
export interface TwoWireProblems {
  noDevice: boolean;
  swapped: boolean;
  noGround: boolean;
}

/** A board's SPI port as the hub sees it. */
export interface SpiController {
  readonly block: string;
  readonly sck: string;
  readonly mosi: string;
  readonly miso: string;
  readonly gnd: string;
  /** The board's HIGH output voltage (V). */
  readonly high: number;
  /** Whether a Net is HIGH now: the board's own drive of a Pin on it, else its voltage. */
  level(net: string): boolean;
  /** Whether one of the board's own output Pins drives this Net. */
  drives(net: string): boolean;
}

/** Why SPI transactions were lost, for Diagnoses (each since the Run began). */
export interface SpiProblems {
  /** No device was selected and on the bus. */
  noDevice: boolean;
  /** A device on the bus has its CS on a Net nothing drives. */
  csNotDriven: boolean;
  /** A device has its MOSI on the board's MISO and its MISO on MOSI. */
  swapped: boolean;
  /** A device's MOSI is on the bus but its SCK isn't. */
  noSck: boolean;
  /** A device doesn't read the mode the board clocks in. */
  mode: boolean;
  /** A device is on the bus without a ground Wire to the board. */
  noGround: boolean;
  /** #284: a device has its clock on the board's data line and its data on the board's clock. */
  clockDataSwapped: boolean;
}

export const noSpiProblems = (): SpiProblems => ({
  noDevice: false,
  csNotDriven: false,
  swapped: false,
  noSck: false,
  mode: false,
  noGround: false,
  clockDataSwapped: false,
});

/** A byte's bits the other way round: what a device reading MSB-first gets from an LSB-first send. */
export const reverseBits = (b: number): number => {
  let r = 0;
  for (let i = 0; i < 8; i++) r |= ((b >> i) & 1) << (7 - i);
  return r;
};

/** A chain of addressable LEDs (WS2812B-style) on a data line. */
export interface LedChain {
  readonly block: string;
  readonly component: string;
  readonly din: string;
  readonly dout: string;
  readonly vdd: string;
  readonly gnd: string;
  /** How many LEDs it has. */
  count(): number;
  /** The frame's colours for its LEDs (0xRRGGBB each), at `time`. */
  show(colours: readonly number[], time: number): void;
}

/** A board Pin sending an addressable-LED frame. */
export interface LedSender {
  readonly block: string;
  /** The Pin's Net, and the board's ground Net. */
  readonly data: string;
  readonly gnd: string;
  /** The Pin's HIGH voltage (V). */
  readonly high: number;
}

/** Why an LED frame was lost, or only just got through. */
export interface LedProblems {
  /** Nothing takes the frame on that Pin's Net. */
  noChain: boolean;
  /** A chain on the line has no ground Wire to the board. */
  noGround: boolean;
  /** The data level is too low for the LEDs' supply: the frame is lost. */
  level: boolean;
  /** The data level is below the LEDs' rated 0.7 × supply but works, just. */
  marginal: boolean;
}

export const noLedProblems = (): LedProblems => ({
  noChain: false,
  noGround: false,
  level: false,
  marginal: false,
});

/** A WS2812B reads HIGH above 0.7 × its supply; below about half of it, nothing gets through. */
export const LED_DATA_HIGH = 0.7;
export const LED_DATA_LOST = 0.5;

/** A CAN frame's header as a trace carries it (#270); its data is the trace's `bytes`. */
export interface CanTraceFrame {
  readonly id: number;
  readonly extended: boolean;
  readonly remote: boolean;
  /** Whether another node acknowledged it. */
  readonly ack: boolean;
}

/** An I2S message's samples as a trace carries them (#270), as signed integers. */
export interface I2sTraceSamples {
  /** Bits a sample. */
  readonly bits: number;
  readonly channels: 1 | 2;
  /** Interleaved left, right when stereo. */
  readonly samples: readonly number[];
}

// ---- 1-Wire (#238) ----------------------------------------------------------

/**
 * A 1-Wire device (a DS18B20): it follows the bus's time slots one bit at a
 * time, as the real chip does, so ROM search works bit by bit.
 */
export interface OneWireDevice {
  readonly block: string;
  readonly component: string;
  readonly dq: string;
  readonly gnd: string;
  /** A reset pulse at `time`: it answers with a presence pulse and waits for a ROM command. */
  reset(time: number): void;
  /** A write slot. */
  writeBit(bit: number, time: number): void;
  /** A read slot: 0 if it pulls DQ low, else 1 (it lets go). */
  readBit(time: number): number;
}

/** A board's 1-Wire Pin as the hub sees it. */
export interface OneWireController {
  readonly block: string;
  /** The Pin's Net, and the board's ground Net. */
  readonly dq: string;
  readonly gnd: string;
  /** The voltage that reads as HIGH (V). */
  readonly highAt: number;
  /** The board's HIGH output voltage (V), for the trace. */
  readonly high: number;
}

/** Why 1-Wire transactions failed, for Diagnoses (each since the Run began). */
export interface OneWireProblems {
  /** DQ doesn't idle HIGH: no pull-up resistor. */
  noPullup: boolean;
  /** A reset found no device on the line. */
  noDevice: boolean;
  /** A device is on DQ without a ground Wire to the board. */
  noGround: boolean;
}

export const noOneWireProblems = (): OneWireProblems => ({
  noPullup: false,
  noDevice: false,
  noGround: false,
});

/** A 1-Wire time slot (s): what a trace's `bitTime` is. */
export const ONE_WIRE_SLOT = 60e-6;

/**
 * One message on a bus, for the oscilloscope's idealised waveform (ADR-0082)
 * and the logic analyser's decoders (#249).
 *
 * - `spi`: the bytes on MOSI; nets `sck`, `mosi` and `cs`.
 * - `led`: an addressable-LED frame (GRB bytes); net `din`.
 * - `uart`: bytes sent on a serial port's TX from `time`, 10 bits each; net `tx`.
 * - `i2c`: one transaction: the address byte (7-bit address << 1, plus 1 for a
 *   read) then the data bytes, at 100 kHz; nets `sda` and `scl`. `nack` when
 *   no device answered the address (only the address byte is sent).
 * - `nec`: one NEC IR message as its four bytes in sending order (address,
 *   address inverse or high byte, command, command inverse), or none for a
 *   repeat code. Nets `out`, `out2` … are receivers' OUT (active low); `pin`
 *   is a board's sender Pin (active high).
 * - `onewire`: one reset-delimited 1-Wire transaction from its reset pulse
 *   (every byte on the wire in order, ROM commands included); net `DQ`.
 * - `rs485`, `can`, `i2s` (#270, ADR-0100): see `rs485.ts`, `can.ts` and `i2s.ts`.
 */
export interface BusTrace {
  readonly kind: 'spi' | 'led' | 'uart' | 'i2c' | 'nec' | 'onewire' | 'rs485' | 'can' | 'i2s';
  readonly time: number;
  /** Seconds per bit. */
  readonly bitTime: number;
  readonly bytes: readonly number[];
  /** The Nets the message is on, by role (see above). */
  readonly nets: Readonly<Record<string, string>>;
  /** The HIGH voltage the lines swing to. */
  readonly high: number;
  readonly mode?: SpiMode;
  /** I2C: no device answered the address. */
  readonly nack?: boolean;
  /** A CAN frame's header (#270). */
  readonly can?: CanTraceFrame;
  /** An I2S message's samples (#270). */
  readonly i2s?: I2sTraceSamples;
}

/** One RS-485 or CAN frame, as the Network monitor lists it (#270). */
export interface BusFrame {
  readonly bus: 'rs485' | 'can';
  readonly time: number;
  /** The sending Component. */
  readonly component: string;
  readonly bytes: readonly number[];
  /** A CAN frame's identifier, and whether it is extended or a remote request. */
  readonly id?: number;
  readonly extended?: boolean;
  readonly remote?: boolean;
  /** How many other parts took it. */
  readonly receivers: number;
  /** Why it was lost (an `Rs485Loss` or `CanLoss`), or null when it got through. */
  readonly lost: string | null;
}

/** Samples that reached an I2S amplifier (#270), for the page's audio context (ADR-0042). */
export interface BusAudio {
  readonly component: string;
  readonly time: number;
  /** Samples a second. */
  readonly rate: number;
  /** Mono, −1 to 1. */
  readonly samples: readonly number[];
}

/** Where the RS-485, CAN and I2S buses put what they carried (#270). */
export interface BusRecorder {
  trace(trace: BusTrace): void;
  frame(frame: BusFrame): void;
  audio(audio: BusAudio): void;
}

/** I2C's standard-mode clock: 100 kHz (s per bit). */
export const I2C_BIT_TIME = 10e-6;

export class BusHub {
  readonly #env: BusEnvironment;
  readonly #ports: UartPort[] = [];
  readonly #devices: I2cDevice[] = [];
  readonly #dht: DhtSensor[] = [];
  readonly #spi: SpiDevice[] = [];
  readonly #leds: LedChain[] = [];
  readonly #twoWire: TwoWireDevice[] = [];
  readonly #oneWire: OneWireDevice[] = [];
  /** Each controller's transaction in progress (since its last reset), for its trace. */
  readonly #oneWireOpen = new Map<string, { time: number; bits: number[]; c: OneWireController }>();
  /** Bus messages since the last `takeTraces`, for the oscilloscope. */
  #traces: BusTrace[] = [];
  /** The pretend server: the last body posted to each path (ADR-0064). */
  readonly #server = new Map<string, string>();
  readonly #requests: NetworkRequest[] = [];
  /** Boards that have joined the network, in order: their address is by this. */
  readonly #stations: string[] = [];
  /** Why the last bytes sent by each port (block/port) didn't arrive. */
  readonly losses = new Map<string, BusLoss>();
  /** IR messages on the Bench (#234, ADR-0084). */
  readonly ir: IrAir;
  /** RS-485 pairs, CAN buses and I2S lines (#270, ADR-0100). */
  readonly rs485: Rs485Bus;
  readonly can: CanBus;
  readonly i2s: I2sBus;
  #frames: BusFrame[] = [];
  #audio: BusAudio[] = [];
  /** The wall-clock time the Run started at: real-time clocks and GPS modules read it (#241). */
  readonly clock: RunClock;
  /** Radio links between radio modules (#223, ADR-0084). */
  readonly radio: RadioAir;
  /** Laser beams on the Bench (#273, #244). */
  readonly laser: LaserBeams;
  /**
   * Bytes sent to a port that hadn't begun yet: boards power up at the same
   * instant but run one after another, so a receiver that begins before a byte
   * has finished arriving still gets it, as on real boards.
   */
  #pending: { from: UartPort; to: UartPort; text: string; time: number; baud: number }[] = [];

  constructor(env: BusEnvironment) {
    this.#env = env;
    this.ir = new IrAir(env, (trace) => this.#trace(trace));
    this.clock = env.clock ?? DEFAULT_RUN_CLOCK;
    this.radio = new RadioAir(env);
    this.laser = new LaserBeams(env);
    const recorder: BusRecorder = {
      trace: (t) => this.#trace(t),
      frame: (f) => {
        this.#frames.push(f);
        if (this.#frames.length > BusHub.FRAMES_KEPT) this.#frames.shift();
      },
      audio: (a) => {
        this.#audio.push(a);
        let total = this.#audio.reduce((n, x) => n + x.samples.length, 0);
        while (total > BusHub.AUDIO_KEPT && this.#audio.length > 1)
          total -= this.#audio.shift()!.samples.length;
      },
    };
    this.rs485 = new Rs485Bus(env, recorder);
    this.can = new CanBus(env, recorder);
    this.i2s = new I2sBus(env, recorder);
  }

  /** RS-485 and CAN frames since the last call, oldest first, for the Network monitor (#270). */
  takeFrames(): BusFrame[] {
    const out = this.#frames;
    this.#frames = [];
    return out;
  }

  /** Samples sent to I2S amplifiers since the last call, oldest first (#270). */
  takeAudio(): BusAudio[] {
    const out = this.#audio;
    this.#audio = [];
    return out;
  }

  /** A Node's voltage (V) in the latest accepted solution: a sensor reading its inputs (#240). */
  voltage(node: string): number {
    return this.#env.voltage(node);
  }

  /** Whether a digital block (by id) is powered now. */
  powered(block: string): boolean {
    return this.#env.powered(block);
  }

  /** The Net a digital block's output drives, if the solver says (#249). */
  outputNet(block: string, output: string): string | undefined {
    return this.#env.outputNet?.(block, output);
  }

  /**
   * Wakes a digital block (by id) at `time`: a device whose pins change when it
   * is read (#245), or a transceiver passing a message on later (#270).
   */
  wake(block: string, time: number, tag: string): void {
    this.#env.wake(block, time, tag);
  }

  // ---- UART ----------------------------------------------------------------

  addPort(port: UartPort): void {
    this.#ports.push(port);
  }

  /**
   * Whether a port's TX is on this Net, so the hub carries what arrives there
   * and the receiver needn't decode it from the Pin's edges (#185).
   */
  fedDirectly(rx: string): boolean {
    return this.#ports.some(
      (p) => p.tx === rx || (this.#env.seriesNets?.(p.tx) ?? []).includes(rx),
    );
  }

  /**
   * Bytes sent on a port's TX at `time`: delivered to every receiver that can
   * read them. `devicesOnly`: only to modules' ports (a Python board's UART,
   * whose bytes reach other boards by message).
   */
  send(from: UartPort, text: string, time: number, devicesOnly = false): void {
    const baud = from.baud();
    if (baud === null || text === '') return;
    const key = `${from.block}/${from.port}`;
    this.#traceUart(from, text, time, baud);
    // Bytes that finished arriving before now can no longer be caught by a late begin.
    this.#pending = this.#pending.filter((p) => p.time + (p.text.length * 10) / p.baud >= time);
    // A module's RX may be behind a series resistor (the DFPlayer's 1 kΩ, a divider's top, #247).
    const via = this.#env.seriesNets?.(from.tx) ?? [];
    for (const to of this.#ports) {
      if (to === from || (to.rx !== from.tx && !via.includes(to.rx))) continue;
      // A Python board's UART reaches modules' ports only, and hears only theirs (#241).
      if (devicesOnly && !to.device) continue;
      if (to.devicesOnly && !from.device) continue;
      const loss = this.#uartLoss(from, to, baud);
      if (loss !== null) {
        this.losses.set(key, loss);
        if (loss === 'notBegun') this.#pending.push({ from, to, text, time, baud });
        continue;
      }
      this.losses.delete(key);
      this.#deliver(to, text, time, baud);
    }
  }

  /**
   * A port began (`Serial.begin`) at `time`: bytes already on their way to it
   * that are still arriving are read from the first that ends after now.
   */
  begin(port: UartPort, time: number): void {
    const waiting = this.#pending.filter((p) => p.to === port);
    if (waiting.length === 0) return;
    this.#pending = this.#pending.filter((p) => p.to !== port);
    for (const p of waiting) {
      const bitTime = 10 / p.baud;
      // The bytes whose stop bit hasn't arrived yet.
      const first = Math.max(0, Math.ceil((time - p.time) / bitTime - 1 + 1e-9));
      if (first >= p.text.length) continue;
      const key = `${p.from.block}/${p.from.port}`;
      // The solver hasn't seen this power-up instant's drive yet, so the line's level
      // can't be read now; it is checked on every byte sent after this.
      const loss = this.#uartLoss(p.from, port, p.baud, false);
      if (loss !== null) {
        this.losses.set(key, loss);
        continue;
      }
      this.losses.delete(key);
      this.#deliver(port, p.text.slice(first), p.time + first * bitTime, p.baud);
    }
  }

  /** Each byte arrives as its stop bit ends: 10 bits a byte (start, 8 data, stop). */
  #deliver(to: UartPort, text: string, time: number, baud: number): void {
    if (to.relay) {
      to.relay(text, time, baud);
      return;
    }
    const bitTime = 10 / baud;
    for (let i = 0; i < text.length; i += 1) to.receive(text[i]!, time + (i + 1) * bitTime);
    // A read waiting for these bytes (readStringUntil) carries on once they are all in.
    this.#env.wake(to.block, time + text.length * bitTime, `uart:${to.port}`);
  }

  /** What the TX line carries, whether or not anything receives it (#249). */
  #traceUart(from: UartPort, text: string, time: number, baud: number): void {
    const level = this.#env.voltage(from.tx) - this.#env.voltage(from.gnd);
    this.#trace({
      kind: 'uart',
      time,
      bitTime: 1 / baud,
      bytes: Array.from(text.slice(0, BusHub.TRACE_BYTES), (c) => c.charCodeAt(0) & 0xff),
      nets: { tx: from.tx },
      high: level > 0.5 ? level : from.highAt / 0.6,
    });
  }

  #uartLoss(from: UartPort, to: UartPort, baud: number, checkLevel = true): BusLoss | null {
    if (to.gnd !== from.gnd) return 'noCommonGround';
    // A transceiver passes on whatever rate comes (#270).
    const theirs = to.relay ? baud : to.baud();
    if (theirs === null) return 'notBegun';
    if (theirs !== baud) return 'baudMismatch';
    if (to.rxDamaged()) return 'damaged';
    if (!checkLevel) return null;
    // The TX line idles HIGH: it must read HIGH at the receiver (on its own RX
    // Net, after any series resistor or divider).
    const level = this.#env.voltage(to.rx) - this.#env.voltage(to.gnd);
    if (level < to.highAt) return 'level';
    return null;
  }

  // ---- I2C -----------------------------------------------------------------

  addDevice(device: I2cDevice): void {
    this.#devices.push(device);
  }

  /** The devices a controller reaches (same SDA, SCL and ground, powered). */
  #reachable(c: I2cController): I2cDevice[] {
    return this.#devices.filter(
      (d) => d.sda === c.sda && d.scl === c.scl && d.gnd === c.gnd && this.#env.powered(d.block),
    );
  }

  /** Both lines idle HIGH: something pulls them up. */
  #pulledUp(c: I2cController): boolean {
    const g = this.#env.voltage(c.gnd);
    return this.#env.voltage(c.sda) - g >= c.highAt && this.#env.voltage(c.scl) - g >= c.highAt;
  }

  #answering(
    c: I2cController,
    address: number,
    problems: I2cProblems,
    time: number,
  ): I2cDevice[] | 4 {
    if (!this.#pulledUp(c)) {
      problems.noPullups = true;
      return 4;
    }
    problems.noPullups = false;
    const there = this.#reachable(c).filter((d) => d.address() === address);
    // A device busy with a write cycle doesn't answer, but is there (#245).
    const at = there.filter((d) => d.busy?.(time) !== true);
    if (at.length === 0 && there.length > 0) return [];
    problems.duplicate = at.length > 1;
    if (at.length === 0) {
      problems.missing.add(address);
      problems.swapped = this.#devices.some(
        (d) => d.sda === c.scl && d.scl === c.sda && d.gnd === c.gnd && this.#env.powered(d.block),
      );
    } else {
      problems.missing.delete(address);
    }
    return at;
  }

  /** `Wire.endTransmission()`: the bytes go to every device at the address. */
  i2cWrite(
    c: I2cController,
    address: number,
    bytes: readonly number[],
    time: number,
    problems: I2cProblems,
    text?: string,
  ): I2cResult {
    const at = this.#answering(c, address, problems, time);
    if (at === 4) return 4;
    this.#traceI2c(c, address, false, at.length === 0 ? [] : bytes, time, at.length === 0);
    if (at.length === 0) return 2;
    for (const d of at) {
      d.write(bytes, time, text);
      this.#env.wake(d.block, time, 'i2c');
    }
    return 0;
  }

  /** `Wire.requestFrom()`: the bytes a device sends back (none if nothing answers). */
  i2cRead(
    c: I2cController,
    address: number,
    count: number,
    time: number,
    problems: I2cProblems,
  ): number[] {
    const at = this.#answering(c, address, problems, time);
    if (at === 4) return [];
    if (at.length === 0) {
      this.#traceI2c(c, address, true, [], time, true);
      return [];
    }
    // Two devices answering together pull each bit low if either does: AND their bytes.
    const replies = at.map((d) => d.read(count, time));
    const reply = replies[0]!.map((b, i) => replies.reduce((x, r) => x & (r[i] ?? 0xff), b));
    this.#traceI2c(c, address, true, reply, time, false);
    return reply;
  }

  /** An I2C transaction on the lines (#249): only when they are pulled up, so it can be seen. */
  #traceI2c(
    c: I2cController,
    address: number,
    read: boolean,
    bytes: readonly number[],
    time: number,
    nack: boolean,
  ): void {
    const g = this.#env.voltage(c.gnd);
    this.#trace({
      kind: 'i2c',
      time,
      bitTime: I2C_BIT_TIME,
      bytes: [((address & 0x7f) << 1) | (read ? 1 : 0), ...bytes.map((b) => b & 0xff)],
      nets: { sda: c.sda, scl: c.scl },
      high: Math.max(this.#env.voltage(c.sda) - g, c.highAt),
      ...(nack && { nack: true }),
    });
  }

  // ---- One-wire sensors ----------------------------------------------------

  addDht(sensor: DhtSensor): void {
    this.#dht.push(sensor);
  }

  /** The DHT sensor on a board Pin's Net, sharing its ground and powered, or null. */
  dhtOn(pin: string, gnd: string): DhtSensor | null {
    return (
      this.#dht.find((s) => s.data === pin && s.gnd === gnd && this.#env.powered(s.block)) ?? null
    );
  }

  // ---- SPI (ADR-0082) ------------------------------------------------------

  addSpiDevice(device: SpiDevice): void {
    this.#spi.push(device);
  }

  /** #277: a board drove `net` HIGH: each device whose CS is on it ends its transaction. */
  spiDeselect(net: string): void {
    for (const d of this.#spi) if (d.cs === net) d.deselect?.();
  }

  /** Whether a device's CS is LOW: driven LOW by the board, or tied to ground. */
  #selected(c: SpiController, d: SpiDevice): boolean | 'undriven' {
    if (d.cs === undefined) return true;
    if (c.drives(d.cs)) return c.level(d.cs) === (d.csActiveHigh === true);
    if (d.cs === d.gnd || d.cs === c.gnd) return true;
    return 'undriven';
  }

  /**
   * One SPI transaction: the bytes reach every selected device on the bus;
   * the reply is what comes back on MISO (0 for each byte when nothing
   * answers, or MISO isn't wired).
   */
  spiTransfer(
    c: SpiController,
    settings: SpiSettings,
    bytes: ArrayLike<number>,
    time: number,
    problems: SpiProblems,
    text?: string,
  ): number[] {
    const reply = new Array<number>(bytes.length).fill(0);
    const sent = settings.msbFirst ? bytes : Array.from(bytes, reverseBits);
    const delivered = this.#deliverSpi(
      c,
      settings,
      c.mosi,
      sent,
      time,
      problems,
      reply,
      new Set(),
      text,
    );
    if (!delivered) problems.noDevice = true;
    if (bytes.length > 0) {
      const cs = this.#spi.find((d) => d.mosi === c.mosi && d.cs !== undefined)?.cs;
      const shown = Math.min(bytes.length, BusHub.TRACE_BYTES);
      this.#trace({
        kind: 'spi',
        time,
        bitTime: 1 / Math.max(1, settings.clock),
        bytes: Array.from({ length: shown }, (_, i) => sent[i]! & 0xff),
        nets: { sck: c.sck, mosi: c.mosi, ...(cs !== undefined && { cs }) },
        high: c.high,
        mode: settings.mode,
      });
    }
    return settings.msbFirst ? reply : reply.map(reverseBits);
  }

  /** Delivers bytes on `mosi` to every device there, then down any daisy chain. */
  #deliverSpi(
    c: SpiController,
    settings: SpiSettings,
    mosi: string,
    bytes: ArrayLike<number>,
    time: number,
    problems: SpiProblems,
    reply: number[],
    seen: Set<SpiDevice>,
    text?: string,
  ): boolean {
    let delivered = false;
    for (const d of this.#spi) {
      if (seen.has(d) || !this.#env.powered(d.block)) continue;
      if (
        !d.readOnly &&
        mosi === c.mosi &&
        d.mosi === c.miso &&
        d.miso !== undefined &&
        d.miso === c.mosi
      ) {
        problems.swapped = true;
        continue;
      }
      // #284: clock and data the wrong way round (an APA102's CI and DI).
      if (!d.readOnly && mosi === c.mosi && d.mosi === c.sck && d.sck === c.mosi) {
        problems.clockDataSwapped = true;
        continue;
      }
      // A read-only device (MAX6675) is on the bus by its SO on the controller's MISO.
      if (d.readOnly ? mosi !== c.mosi || d.miso !== c.miso : d.mosi !== mosi) continue;
      if (d.sck !== c.sck) {
        problems.noSck = true;
        continue;
      }
      if (d.gnd !== c.gnd) {
        problems.noGround = true;
        continue;
      }
      const selected = this.#selected(c, d);
      if (selected === 'undriven') {
        problems.csNotDriven = true;
        continue;
      }
      if (!selected) continue;
      if (!d.modes.includes(settings.mode)) {
        problems.mode = true;
        continue;
      }
      seen.add(d);
      delivered = true;
      const back = d.transfer(bytes, time, (net) => c.level(net), text);
      this.#env.wake(d.block, time, 'spi');
      if (d.miso !== undefined && d.miso === c.miso) {
        for (let i = 0; i < reply.length && i < back.length; i++) reply[i] = back[i]! & 0xff;
      }
      if (d.dout !== undefined && d.passOn) {
        const on = d.passOn(bytes);
        if (on.length > 0) this.#deliverSpi(c, settings, d.dout, on, time, problems, reply, seen);
      }
    }
    return delivered;
  }

  // ---- TM1637 two-wire line (#232) ------------------------------------------

  addTwoWire(device: TwoWireDevice): void {
    this.#twoWire.push(device);
  }

  /** Start…stop messages from a board's CLK and DIO Pins to the device on them. */
  twoWireWrite(
    from: { readonly clk: string; readonly dio: string; readonly gnd: string },
    messages: readonly (readonly number[])[],
    time: number,
    problems: TwoWireProblems,
  ): boolean {
    let delivered = false;
    for (const d of this.#twoWire) {
      if (!this.#env.powered(d.block)) continue;
      if (d.clk === from.dio && d.dio === from.clk) {
        problems.swapped = true;
        continue;
      }
      if (d.clk !== from.clk || d.dio !== from.dio) continue;
      if (d.gnd !== from.gnd) {
        problems.noGround = true;
        continue;
      }
      delivered = true;
      for (const m of messages) d.message(m);
      this.#env.wake(d.block, time, 'twoWire');
    }
    if (!delivered) problems.noDevice = true;
    return delivered;
  }

  // ---- 1-Wire (#238) ---------------------------------------------------------

  addOneWire(device: OneWireDevice): void {
    this.#oneWire.push(device);
  }

  /** The devices on a controller's line: same DQ and ground, powered. */
  #onLine(c: OneWireController, problems?: OneWireProblems): OneWireDevice[] {
    return this.#oneWire.filter((d) => {
      if (d.dq !== c.dq || !this.#env.powered(d.block)) return false;
      if (d.gnd !== c.gnd) {
        if (problems) problems.noGround = true;
        return false;
      }
      return true;
    });
  }

  /** DQ idles HIGH with the board's Pin let go: something pulls it up. */
  #oneWirePulledUp(c: OneWireController): boolean {
    return this.#env.voltage(c.dq) - this.#env.voltage(c.gnd) >= c.highAt;
  }

  /**
   * A reset pulse on a controller's DQ: whether any device answered with a
   * presence pulse. It ends the controller's last transaction (its trace) and
   * starts the next. With no pull-up the line never comes back HIGH, so
   * nothing works and nothing answers.
   */
  oneWireReset(c: OneWireController, time: number, problems: OneWireProblems): boolean {
    this.oneWireEnd(c);
    if (!this.#oneWirePulledUp(c)) {
      problems.noPullup = true;
      return false;
    }
    problems.noPullup = false;
    this.#oneWireOpen.set(`${c.block}/${c.dq}`, { time, bits: [], c });
    const devices = this.#onLine(c, problems);
    for (const d of devices) {
      d.reset(time);
      this.#env.wake(d.block, time, 'onewire');
    }
    problems.noDevice = devices.length === 0;
    return devices.length > 0;
  }

  /** A write slot: every device on the line takes the bit. */
  oneWireWriteBit(c: OneWireController, bit: number, time: number): void {
    const open = this.#oneWireOpen.get(`${c.block}/${c.dq}`);
    if (!open || !this.#oneWirePulledUp(c)) return;
    open.bits.push(bit & 1);
    for (const d of this.#onLine(c)) d.writeBit(bit & 1, time);
  }

  /** A read slot: 0 if any device pulls DQ low (wired AND), else 1; 0 with no pull-up. */
  oneWireReadBit(c: OneWireController, time: number): number {
    if (!this.#oneWirePulledUp(c)) return 0;
    let bit = 1;
    for (const d of this.#onLine(c)) bit &= d.readBit(time);
    this.#oneWireOpen.get(`${c.block}/${c.dq}`)?.bits.push(bit);
    return bit;
  }

  /**
   * Ends a controller's transaction: its bits, packed LSB first as 1-Wire
   * sends them, become one `onewire` trace (ROM commands included).
   */
  oneWireEnd(c: OneWireController): void {
    const key = `${c.block}/${c.dq}`;
    const open = this.#oneWireOpen.get(key);
    if (!open) return;
    this.#oneWireOpen.delete(key);
    if (open.bits.length === 0) return;
    const bytes: number[] = [];
    for (let i = 0; i < open.bits.length; i += 8) {
      let b = 0;
      for (let k = 0; k < 8 && i + k < open.bits.length; k++) b |= open.bits[i + k]! << k;
      bytes.push(b);
    }
    this.#trace({
      kind: 'onewire',
      time: open.time,
      bitTime: ONE_WIRE_SLOT,
      bytes,
      nets: { DQ: open.c.dq },
      high: open.c.high,
    });
  }

  // ---- Addressable-LED line (ADR-0082) -------------------------------------

  addLedChain(chain: LedChain): void {
    this.#leds.push(chain);
  }

  /**
   * One frame of colours (0xRRGGBB) down the data line on `from.data`: each
   * chain takes its LEDs' colours and passes the rest on through DOUT.
   */
  ledWrite(from: LedSender, colours: readonly number[], time: number, problems: LedProblems): void {
    let net = from.data;
    let high = from.high;
    let gnd = from.gnd;
    let rest = colours;
    let first = true;
    const seen = new Set<LedChain>();
    for (;;) {
      const via = this.#env.seriesNets?.(net) ?? [];
      const chain = this.#leds.find(
        (l) => (l.din === net || via.includes(l.din)) && !seen.has(l) && this.#env.powered(l.block),
      );
      if (chain === undefined) {
        if (first) problems.noChain = true;
        break;
      }
      seen.add(chain);
      if (chain.gnd !== gnd) {
        problems.noGround = true;
        break;
      }
      const supply = this.#env.voltage(chain.vdd) - this.#env.voltage(chain.gnd);
      if (high < LED_DATA_LOST * supply) {
        problems.level = true;
        break;
      }
      if (first && high < LED_DATA_HIGH * supply) problems.marginal = true;
      const n = chain.count();
      chain.show(rest.slice(0, n), time);
      this.#env.wake(chain.block, time, 'led');
      rest = rest.slice(n);
      // Each LED sends the rest on at its own supply's level.
      net = chain.dout;
      high = supply;
      gnd = chain.gnd;
      first = false;
      if (rest.length === 0) break;
    }
    if (colours.length > 0) {
      const bytes: number[] = [];
      for (const c of colours.slice(0, Math.ceil(BusHub.TRACE_BYTES / 3)))
        bytes.push((c >> 8) & 0xff, (c >> 16) & 0xff, c & 0xff);
      this.#trace({
        kind: 'led',
        time,
        // 800 kHz: 1.25 µs a bit.
        bitTime: 1.25e-6,
        bytes,
        nets: { din: from.data },
        high: from.high,
      });
    }
  }

  // ---- Idealised waveforms (ADR-0082) --------------------------------------

  /** Messages longer than this many bytes are cut short on the oscilloscope. */
  static readonly TRACE_BYTES = 64;
  static readonly TRACE_KEPT = 32;
  /** RS-485 and CAN frames kept between two takes (#270). */
  static readonly FRAMES_KEPT = 200;
  /** Audio samples kept between two takes (#270): about a second. */
  static readonly AUDIO_KEPT = 48_000;

  /**
   * Records a message for the oscilloscope and logic analyser: for buses
   * modelled outside the hub (IR here, the 1-Wire bus of #238).
   */
  trace(trace: BusTrace): void {
    this.#trace(trace);
  }

  #trace(trace: BusTrace): void {
    const bytes =
      trace.bytes.length > BusHub.TRACE_BYTES
        ? trace.bytes.slice(0, BusHub.TRACE_BYTES)
        : trace.bytes;
    this.#traces.push({ ...trace, bytes });
    if (this.#traces.length > BusHub.TRACE_KEPT) this.#traces.shift();
  }

  /** The bus messages since the last call, oldest first (the worker sends them to the page). */
  takeTraces(): BusTrace[] {
    const out = this.#traces;
    this.#traces = [];
    return out;
  }

  // ---- Network (ADR-0064) --------------------------------------------------

  /** A board joining the pretend network: its address on it. */
  join(component: string): string {
    let i = this.#stations.indexOf(component);
    if (i < 0) {
      this.#stations.push(component);
      i = this.#stations.length - 1;
    }
    return `192.168.4.${10 + i}`;
  }

  /** An HTTP request to the pretend server. Nothing ever leaves the browser. */
  http(
    component: string,
    method: 'GET' | 'POST',
    url: string,
    body: string,
    time: number,
  ): NetworkRequest {
    const path = urlPath(url);
    const key = withoutQuery(path);
    let status: number;
    let response: string;
    if (method === 'POST') {
      this.#server.set(key, body);
      status = 200;
      response = 'OK';
    } else {
      const stored = this.#server.get(key);
      status = stored === undefined ? 404 : 200;
      response = stored ?? '';
    }
    const request: NetworkRequest = { time, component, method, path, body, status, response };
    this.#requests.push(request);
    return request;
  }

  /** Every request so far, oldest first (tests). */
  get requests(): readonly NetworkRequest[] {
    return this.#requests;
  }
}
