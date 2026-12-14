import {
  ATMEGA328P_PROFILE,
  type BoardProfile,
  type DigitalBlockElement,
  type ProgramLanguage,
} from '../model';
import { boardLibraries, serialPortNames, type PinEdgeListener } from './board-libraries';
import type { BusHub, UartPort } from './bus';
import { inputLibraries } from './input-libraries';
import type { OutputLevel } from './digital';
import type { LogicContext, LogicModel } from './logic';
import {
  boardCompileOptions,
  compileProgram,
  fileIndexOf,
  HostError,
  lineInFile,
  locate,
  Machine,
  type SliceEnd,
  type SourceFile,
} from './mcu';
import { createPrng } from './prng';
import { PI_SPI_CHIP_SELECTS } from './python/pi-bus';
import { stepperLibraries } from './stepper-library';
import { shieldLibraries } from './shield-libraries';
import { shiftLibrary } from './shift-library';
import {
  compilePython,
  createPythonMachine,
  pythonCompileOptions,
  type PySliceEnd,
  type PythonBoard,
  type PythonMachine,
  type PythonHost,
  type SpiBus,
} from './python';

/**
 * The microcontroller Board's digital block (#99, ADR-0008, ADR-0014): runs
 * the Board's program in the C-subset interpreter, in step with the solver.
 *
 * - On power-up (and again after any brown-out) the program starts from the
 *   top: globals, `setup()`, then `loop()` forever. Every Pin starts as a
 *   floating input, as after a reset.
 * - The interpreter runs in slices. A slice ends at a `delay` or when the
 *   instruction budget is used up; the block then sleeps until that simulated
 *   time with a `wake` event, so a delay never blocks the worker and a busy
 *   `loop()` still lets simulated time move on.
 * - Within a slice the interpreter's own clock runs ahead of the solver by a
 *   microsecond per instruction. Each Pin change is scheduled at the
 *   interpreter's time, so `digitalWrite` timing is right to the instruction.
 *   Reads (`digitalRead`, `analogRead`) see the Circuit as it was at the start
 *   of the slice.
 * - `analogWrite` on a PWM Pin (3, 5, 6, 9, 10, 11) makes real edges from a
 *   free-running timer: high for value/255 of each period, at about 490 Hz
 *   (980 Hz on 5 and 6). On other Pins it is HIGH from 128 and LOW below, as
 *   on an Uno.
 * - Built-in libraries (ADR-0062) and `tone`/`pulseIn` are carried out here:
 *   a `Servo` sends 50 Hz pulses on its Pin, `tone` a 50 % square wave, and
 *   `pulseIn` waits (ending the slice) until the Pin's pulse has ended,
 *   timing it from the Pin's real edges. Serial ports, `Wire`, the screen,
 *   DHT, `WiFi` and `HTTPClient` are in `board-libraries.ts`; they reach
 *   other boards and devices through the Run's bus hub (ADR-0063).
 * - A serial read that waits for bytes (`readStringUntil`) ends the slice;
 *   the Program runs again when bytes arrive or its timeout passes.
 * - `Serial` also goes out on the board's TX Pin as real edges (#185): a
 *   start bit, 8 data bits from the lowest, a stop bit, at the baud rate.
 *   RX decodes bytes the same way, sampling each bit in its middle, when
 *   no port's TX is wired straight to it (the bus hub carries those). So
 *   two boards talk through a level shifter too.
 * - A Python Program (ADR-0061) runs in the Python-subset interpreter on the
 *   same host, with the board's modules (`machine`, `gpiozero` …). Its UARTs
 *   and a board's USB link (#178, ADR-0071) carry bytes message by message
 *   through `LogicContext.serialSend` / `serialReceive`; C's `Serial` sends
 *   them that way too, so a Python board or a USB link hears it, and takes
 *   what they send into the same receive buffer as the bus hub's bytes.
 * - Pin interrupts and timers (#225, ADR-0087): `watchPin` calls listeners at
 *   each Pin edge with the edge's exact time, and `at` calls back at a
 *   simulated time. `attachInterrupt`, `Pin.irq`, `machine.Timer` and
 *   gpiozero's `when_pressed` use them to ask the machine for a handler; the
 *   board then runs the Program at once, so the handler starts at the edge
 *   (or where the main code's clock has got to, if a busy slice ran ahead).
 *   Built-in libraries use the same two hooks to time pulses.
 */

/** How a board's Pins are found by the number a Program uses (ADR-0065). */
interface PinTable {
  /** I/O Pin ids, in the board's `io` order: the index is the Pin's slot. */
  readonly ids: readonly string[];
  /** Program number → slot. */
  readonly byNumber: ReadonlyMap<number, number>;
  readonly pwm: ReadonlySet<number>;
  readonly fastPwm: ReadonlySet<number>;
  readonly inputOnly: ReadonlySet<number>;
  /** ADC channel → slot, and Program number → slot for Pins with an ADC. */
  readonly adcByChannel: ReadonlyMap<number, number>;
  readonly adcByNumber: ReadonlyMap<number, number>;
  readonly adcSteps: number;
}

function pinTable(board: BoardProfile): PinTable {
  const byNumber = new Map<number, number>();
  const adcByChannel = new Map<number, number>();
  const adcByNumber = new Map<number, number>();
  const pwm = new Set<number>();
  const inputOnly = new Set<number>();
  board.io.forEach((io, slot) => {
    byNumber.set(io.number, slot);
    if (io.pwm) pwm.add(slot);
    if (io.inputOnly) inputOnly.add(slot);
    if (io.adc !== undefined) {
      adcByChannel.set(io.adc, slot);
      adcByNumber.set(io.number, slot);
    }
  });
  const fastPwm = new Set(
    (board.fastPwm?.pins ?? []).flatMap((n) => {
      const slot = byNumber.get(n);
      return slot === undefined ? [] : [slot];
    }),
  );
  return {
    ids: board.io.map((io) => io.pin),
    byNumber,
    pwm,
    fastPwm,
    inputOnly,
    adcByChannel,
    adcByNumber,
    adcSteps: 2 ** board.adcBits,
  };
}

type PinMode = 'input' | 'output' | 'inputPullup';

interface PinState {
  mode: PinMode;
  /** The output latch (digitalWrite's last value); HIGH on an input turns the pull-up on. */
  high: boolean;
  /**
   * Active pulses (PWM, a Servo, a tone), if any, counted from `origin`.
   * `generation` invalidates edges scheduled for an older duty.
   */
  pwm: { readonly duty: number; readonly period: number; readonly origin: number } | null;
  generation: number;
}

/**
 * How long after the program changes a Pin's drive a read waits, so the
 * solver has seen the change (well past the block's 125 ns propagation delay).
 */
const SETTLE_TIME = 2e-6;

/**
 * math.h functions a C Program calls through the host (#239), beyond the
 * sqrt, pow, sin and cos the machine has its own instructions for. `round`
 * is Arduino's macro: halves go away from zero.
 */
const MATH_FUNCTIONS: Readonly<Record<string, (x: number, y: number) => number>> = {
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  atan2: Math.atan2,
  exp: Math.exp,
  log: Math.log,
  log10: Math.log10,
  fabs: Math.abs,
  floor: Math.floor,
  ceil: Math.ceil,
  round: (x) => (x >= 0 ? Math.floor(x + 0.5) : Math.ceil(x - 0.5)),
};
/** Library object numbers for MicroPython's SPI buses and `neopixel` lines, above any a Program makes. */
const PYTHON_SPI = 1_000_000;
const PYTHON_PIXELS = 2_000_000;

/** A Servo's pulse period (50 Hz) and default pulse widths (µs) for 0° and 180°. */
export const SERVO_PERIOD = 0.02;
export const SERVO_MIN_PULSE = 1000;
export const SERVO_MAX_PULSE = 2000;
/** `pulseIn`'s default timeout (s), as on an Uno. */
const PULSE_IN_TIMEOUT = 1;
/** Bytes not yet sent may queue this far ahead (s) before new ones are dropped. */
const TX_BACKLOG = 1;

interface ServoState {
  slot: number | null;
  min: number;
  max: number;
  /** The pulse width (µs) last written. */
  micros: number;
}

/** A `pulseIn` waiting for its pulse: 0 waits for the Pin to leave `level`, 1 for the pulse to start, 2 for it to end. */
interface PulseWait {
  readonly slot: number;
  readonly level: boolean;
  readonly deadline: number;
  phase: 0 | 1 | 2;
  start: number;
  /** The pulse's length (µs), once it has ended. */
  result: number | null;
}

/** A C or Python machine, as the board runs it. */
interface Runner {
  run(now: number): SliceEnd | PySliceEnd;
  /** The line running now, and its line at the top level (in `setup`/`loop`, or the module). */
  readonly currentLine: number;
  readonly entryLine: number;
  /** An interrupt handler is waiting to run (#225). */
  readonly interruptPending: boolean;
}

/** attachInterrupt's modes, as the C constants give them. */
const CHANGE = 1;
const FALLING = 2;
const RISING = 3;

export function microcontroller(
  params: Readonly<Record<string, number>>,
  program: string,
  board: BoardProfile = ATMEGA328P_PROFILE,
  element?: DigitalBlockElement,
  bus: BusHub | null = null,
): LogicModel {
  const table = pinTable(board);
  const PIN_IDS = table.ids;
  const language: ProgramLanguage = element?.language ?? 'c';
  /** Every file of the Program (ADR-0083), the entry file first. */
  const files: readonly SourceFile[] = element?.files ?? [
    { name: language === 'python' ? 'main.py' : 'main.cpp', text: program },
  ];
  const compiled =
    language === 'python'
      ? compilePython(files, pythonCompileOptions(board))
      : compileProgram(files, boardCompileOptions(board));
  /** The Python machine, for its REPL once the Program has ended (ADR-0083). */
  let python: PythonMachine | null = null;
  /** Text typed at the REPL, until the block next runs (`serialInput` has no context to print in). */
  let replInbox = '';
  const pwmFrequency = params.pwmFrequency ?? 490.2;
  const pwmFrequencyFast = params.pwmFrequencyFast ?? 976.56;

  /** Slot of a Program's Pin number, or a runtime error naming it. */
  const slotOf = (pin: number, fn: string): number => {
    const slot = Number.isInteger(pin) ? table.byNumber.get(pin) : undefined;
    if (slot === undefined) throw new HostError('pin', { pin, function: fn });
    return slot;
  };
  /** The ADC's Pin for `analogRead`: a channel number (0, 1 …), or a Pin number or constant (A0). */
  const analogSlotOf = (pin: number): number => {
    const slot = table.adcByNumber.get(pin) ?? table.adcByChannel.get(pin);
    if (slot === undefined) throw new HostError('pin', { pin, function: 'analogRead' });
    return slot;
  };
  /** Pins damaged by over-voltage (#164): they drive nothing and read as unknown. */
  const damaged = new Set<number>();
  /** What a damaged Pin reads: noise, not the Net. */
  const noise = createPrng(0x5eed);

  let machine: Runner | null = null;
  /** The same machine when it runs C: `attachInterrupt` asks it for handlers. */
  let cMachine: Machine | null = null;
  /**
   * A Python Program that ran to its last line: its IRQs and timers still run
   * (#225), as on a MicroPython board.
   */
  let ended = false;
  /** Edge listeners by Pin slot (#225). */
  const listeners = new Map<number, Set<PinEdgeListener>>();
  /** Callbacks at a simulated time, by number (#225). */
  const timers = new Map<number, (time: number) => void>();
  let timerSeq = 0;
  /** C's attached interrupts: interrupt number → stops watching its Pin. */
  const attached = new Map<number, () => void>();
  /** Bytes a Python Program's ports received by message and not yet read (one character per byte). */
  const received = new Map<string, string>();
  /** Baud rate each port was opened at (0 when the Program never said). */
  const bauds = new Map<string, number>();
  /** The port the Serial Monitor uses: the board's `Serial` UART, if it has one. */
  const monitorPort = board.uarts.find((u) => u.port === 'Serial')?.port ?? null;
  /** C's serial port names, `Serial` first (as `board-libraries.ts` numbers them). */
  const portNames = serialPortNames(board);
  /** Bumped on every power-up, so wake events from before a reset are ignored. */
  let generation = 0;
  /** Simulated time of the last power-up: the PWM timer counts from here. */
  let poweredAt = 0;
  let running = false;
  /** A Single-board computer's pretend boot (#178): true from power-up until its Program starts. */
  let booting = false;
  /** #279: held in reset by a reset Pin, or in deep sleep until `sleepUntil`. */
  let inReset = false;
  let asleep = false;
  let sleepUntil: number | null = null;
  /** `ESP.restart()`: the chip starts again by itself after its short sleep. */
  let selfWake = false;
  /** How the last slice ended: a Program waiting on a `budget` slice may carry on when bytes arrive. */
  let lastEnd: string | null = null;
  /** Bumped by every slice's wake, so only the latest one runs the program. */
  let sliceWake = 0;
  let ctx: LogicContext | null = null;
  /** Library objects by number (ADR-0062): the Servos. */
  const servos = new Map<number, ServoState>();
  let pulseWait: PulseWait | null = null;
  /** The UART (#185): its Pin slots, bit time, and where sending and receiving have got to. */
  const uart = board.uarts.find((u) => u.port === 'Serial');
  const txSlot = uart ? PIN_IDS.indexOf(uart.tx) : -1;
  const rxSlot = uart ? PIN_IDS.indexOf(uart.rx) : -1;
  let bitTime = 0;
  let txFree = 0;
  /** A byte being received: when its start bit began, and its bits so far. */
  let rxByte: { start: number; bits: number; value: number } | null = null;
  let rxSeq = 0;
  /**
   * Just after the program last changed a Pin's drive. While this is later
   * than the solver's time, the solver hasn't seen the change, so a read
   * would see the old voltages: it waits until then (`settleBeforeRead`).
   */
  let settledAt = 0;
  const pins: PinState[] = PIN_IDS.map(() => ({
    mode: 'input',
    high: false,
    pwm: null,
    generation: 0,
  }));

  /** What a Pin's mode and latch drive it at. */
  const levelOf = (state: PinState): OutputLevel =>
    state.mode === 'output'
      ? state.high
        ? 'high'
        : 'low'
      : state.mode === 'inputPullup' || state.high
        ? 'pullup'
        : 'float';

  /** The level each Pin was last set to (by the program or a PWM edge). */
  const driven: (OutputLevel | undefined)[] = PIN_IDS.map(() => undefined);

  const set = (pin: number, level: OutputLevel, time: number) => {
    const c = ctx!;
    driven[pin] = level;
    c.set(PIN_IDS[pin]!, damaged.has(pin) ? 'float' : level, Math.max(0, time - c.time));
  };

  /** A change from the program itself (not a PWM edge): a read must wait for the solver. */
  const drive = (pin: number, level: OutputLevel, time: number) => {
    // Writing the level a Pin already has changes nothing: no need to wait.
    if (driven[pin] === level) return;
    set(pin, level, time);
    settledAt = Math.max(settledAt, time + SETTLE_TIME);
    // #277: a chip select going HIGH ends an SPI transaction at once, even within a slice.
    if (level === 'high' && bus) {
      const net = element?.inputs[PIN_IDS[pin]!]?.node;
      if (net !== undefined) bus.spiDeselect(net);
    }
  };

  const stopPwm = (pin: number) => {
    const state = pins[pin]!;
    if (state.pwm) {
      state.pwm = null;
      state.generation += 1;
    }
  };

  /** Drives a PWM Pin for the timer phase at `time` and schedules its next edge. */
  const pwmStep = (pin: number, time: number) => {
    const state = pins[pin]!;
    if (!state.pwm) return;
    const { duty, period, origin } = state.pwm;
    const elapsed = Math.max(0, time - origin);
    // Work from the cycle number so edges never drift.
    const cycle = Math.floor(elapsed / period + 1e-9);
    const start = origin + cycle * period;
    const fall = start + duty * period;
    const high = time < fall - 1e-12;
    set(pin, high ? 'high' : 'low', time);
    const next = high ? fall : start + period;
    ctx!.wake(next, `pwm:${pin}:${generation}:${state.generation}`);
  };

  /** Starts repeating pulses on an output Pin (PWM, a Servo or a tone). */
  const startPulses = (slot: number, pwm: NonNullable<PinState['pwm']>, time: number) => {
    const state = pins[slot]!;
    state.mode = 'output';
    stopPwm(slot);
    state.pwm = pwm;
    state.generation += 1;
    pwmStep(slot, time);
    settledAt = Math.max(settledAt, time + SETTLE_TIME);
  };

  /** Stops a Pin's pulses and drives it low (`noTone`, `Servo.detach`). */
  const stopPulses = (slot: number, time: number) => {
    const state = pins[slot]!;
    stopPwm(slot);
    state.mode = 'output';
    state.high = false;
    drive(slot, 'low', time);
  };

  const libraries = boardLibraries({
    component: element?.component ?? element?.id ?? '',
    block: element?.id ?? '',
    // A Python Program's UARTs go message by message (ADR-0063), not through the bus hub.
    profile: language === 'python' ? { ...board, uarts: [] } : board,
    bus,
    gnd: element?.gnd ?? '',
    node: (pin) => element?.inputs[pin]?.node,
    pinOf: (number) => {
      const slot = table.byNumber.get(number);
      return slot === undefined ? undefined : PIN_IDS[slot];
    },
    damaged: (pin) => damaged.has(PIN_IDS.indexOf(pin)),
    idleHigh: (pin, time) => {
      const slot = PIN_IDS.indexOf(pin);
      if (slot < 0) return;
      const state = pins[slot]!;
      stopPwm(slot);
      state.mode = 'output';
      state.high = true;
      drive(slot, 'high', time);
    },
    write: (pin, high, time) => {
      const slot = PIN_IDS.indexOf(pin);
      if (slot < 0 || table.inputOnly.has(slot)) return;
      const state = pins[slot]!;
      stopPwm(slot);
      state.mode = 'output';
      state.high = high;
      // A later edge (an IR mark) is like a PWM edge: reads needn't wait for it.
      if (ctx && time > ctx.time + SETTLE_TIME) set(slot, high ? 'high' : 'low', time);
      else drive(slot, high ? 'high' : 'low', time);
    },
    ctx: () => ctx!,
    levelOf: (pin) => {
      const slot = PIN_IDS.indexOf(pin);
      const level = slot < 0 || damaged.has(slot) ? undefined : driven[slot];
      return level === 'high' ? true : level === 'low' ? false : undefined;
    },
    read: (pin) => ctx?.inputs[pin] ?? false,
    drivePin: (pin, high, time) => {
      const slot = PIN_IDS.indexOf(pin);
      if (slot < 0) return;
      const state = pins[slot]!;
      stopPwm(slot);
      state.mode = 'output';
      state.high = high;
      drive(slot, high ? 'high' : 'low', time);
    },
    watchPin: (pin, listener) => {
      const slot = PIN_IDS.indexOf(pin);
      return slot < 0 ? () => undefined : watchSlot(slot, listener);
    },
    at: (time, fn) => at(time, fn),
    // #286 a library's callback (ModbusMaster's preTransmission) runs as a handler.
    handler: (fn) => cMachine?.interrupt(`lib${fn}`, fn),
    transmit: (index, text, time) => {
      if (index === 0)
        transmit(
          [...text].map((ch) => ch.charCodeAt(0) & 0xff),
          time,
        );
      // By message too (ADR-0063), for a Python board or a USB link (#178): `edges`
      // tells a C board on the bus hub it already has these bytes.
      const name = portNames[index];
      if (name !== undefined) sendSerial(name, text, time, true);
    },
  });
  /**
   * A Python board's UARTs on the bus hub (#247): they talk to other boards by
   * message (`sendSerial`), but reach modules on their Pins (an HC-05, a
   * DFPlayer) through the hub, and take what those send back.
   */
  const pythonPorts = new Map<string, UartPort>();
  /** When each of those ports opened (its TX went HIGH). */
  const pythonOpenedAt = new Map<string, number>();
  /** When each Python hub port's TX has sent all it was given (#247). */
  const pythonTxFreeAt = new Map<string, number>();
  /** Bytes from the hub still on their way: each is read once its stop bit has arrived. */
  let pythonArriving: { port: string; char: string; at: number }[] = [];
  const pythonArrived = () => {
    if (pythonArriving.length === 0) return;
    const now = ctx?.time ?? Infinity;
    for (const b of pythonArriving)
      if (b.at <= now + 1e-12) received.set(b.port, (received.get(b.port) ?? '') + b.char);
    pythonArriving = pythonArriving.filter((b) => b.at > now + 1e-12);
  };
  if (language === 'python' && bus && element) {
    board.uarts.forEach((u, i) => {
      const tx = element.inputs[u.tx]?.node;
      const rx = element.inputs[u.rx]?.node;
      if (tx === undefined || rx === undefined) return;
      const port: UartPort = {
        block: element.id,
        component: element.component ?? element.id,
        port: 200 + i,
        tx,
        rx,
        gnd: element.gnd,
        highAt: board.logicVoltage * board.inputThreshold.high,
        baud: () => bauds.get(u.port) || null,
        rxDamaged: () => damaged.has(PIN_IDS.indexOf(u.rx)),
        receive: (char, at) => pythonArriving.push({ port: u.port, char, at }),
        // #241: another board's bytes come by message, so only modules' (the GPS's) from the hub.
        devicesOnly: true,
      };
      bus.addPort(port);
      pythonPorts.set(u.port, port);
    });
  }
  /** MicroPython's SPI buses, as `MachineSPI` library objects, one per setting (#221). */
  const pythonBuses = new Map<string, number>();
  const pythonSpiObject = (bus: SpiBus, time: number): number => {
    const key = JSON.stringify(bus);
    let object = pythonBuses.get(key);
    if (object !== undefined) return object;
    object = PYTHON_SPI + pythonBuses.size;
    pythonBuses.set(key, object);
    // The board's SPI ports: the ESP32's VSPI (2) is its `SPI` port; HSPI (1) has no fixed Pins here.
    const port =
      bus.id === null ? -1 : board.chip?.startsWith('ESP32') ? (bus.id === 2 ? 0 : -1) : bus.id;
    libraries.call(
      { name: 'MachineSPI.init', object, argCount: 8, returns: true },
      [
        port,
        bus.baudrate,
        bus.polarity,
        bus.phase,
        bus.firstbit === 'msb' ? 1 : 0,
        bus.sck ?? -1,
        bus.mosi ?? -1,
        bus.miso ?? -1,
      ],
      time,
    );
    return object;
  };
  /** The LED count each `neopixel` Pin was last written with. */
  const pythonPixels = new Map<number, number>();

  // Stepper and AccelStepper (#243) step the motor through the board's own Pins.
  const steppers = stepperLibraries({
    pinMode: (pin, mode, time) => host.pinMode(pin, mode, time),
    digitalWrite: (pin, high, time) => host.digitalWrite(pin, high, time),
  });
  // #280 Shields: AFMotor drives the motor shield's latch and PWM Pins.
  const shields = shieldLibraries({
    pinMode: (pin, mode, time) => host.pinMode(pin, mode, time),
    digitalWrite: (pin, high, time) => host.digitalWrite(pin, high, time),
    analogWrite: (pin, value, time) => host.analogWrite(pin, value, time),
  });

  // shiftOut and shiftIn (#245): real edges on the board's own Pins.
  const shifts = shiftLibrary({
    digitalWrite: (pin, high, time) => host.digitalWrite(pin, high, time),
    digitalRead: (pin, time) => host.digitalRead(pin, time),
    settleBeforeRead: (time) => host.settleBeforeRead?.(time),
  });

  const outputSlot = (pin: number, fn: string): number => {
    const slot = slotOf(pin, fn);
    if (table.inputOnly.has(slot)) throw new HostError('host', { reason: 'inputOnly', pin });
    return slot;
  };

  /** Calls `listener` at each edge of a Pin slot (#225); returns what stops it. */
  const watchSlot = (slot: number, listener: PinEdgeListener): (() => void) => {
    let set = listeners.get(slot);
    if (set === undefined) {
      set = new Set();
      listeners.set(slot, set);
    }
    set.add(listener);
    const owner = set;
    return () => owner.delete(listener);
  };

  /** Calls `fn` at `time` (#225), through a wake; returns what cancels it. */
  const at = (time: number, fn: (time: number) => void): (() => void) => {
    const id = ++timerSeq;
    timers.set(id, fn);
    ctx!.wake(time, `at:${generation}:${id}`);
    return () => timers.delete(id);
  };

  /** The Pins that can trigger an interrupt (#225). */
  const interruptPins: readonly number[] = board.interruptPins ?? board.io.map((io) => io.number);
  /** `digitalPinToInterrupt`: a Pin's interrupt number, or an error naming the Pin. */
  const interruptOf = (pin: number): number => {
    if (!interruptPins.includes(pin)) throw new HostError('host', { reason: 'noInterrupt', pin });
    return board.interruptsByNumber ? interruptPins.indexOf(pin) : pin;
  };
  /** The Pin slot an interrupt number watches, or an error naming the number. */
  const interruptSlot = (number: number): number => {
    const pin = board.interruptsByNumber
      ? interruptPins[number]
      : interruptPins.includes(number)
        ? number
        : undefined;
    if (pin === undefined || !Number.isInteger(number))
      throw new HostError('host', { reason: 'interruptNumber', number });
    return slotOf(pin, 'attachInterrupt');
  };
  const detachInterrupt = (number: number) => {
    attached.get(number)?.();
    attached.delete(number);
    cMachine?.cancelInterrupt(`int${number}`);
  };
  /** attachInterrupt(number, handler, mode): the handler is a C function's index. */
  const attachInterrupt = (number: number, handler: number, mode: number) => {
    const slot = interruptSlot(number);
    if (mode !== CHANGE && mode !== FALLING && mode !== RISING)
      throw new HostError('host', { reason: 'interruptMode', mode });
    detachInterrupt(number);
    const source = `int${number}`;
    const stop = watchSlot(slot, (high) => {
      if (mode === CHANGE || (mode === RISING) === high) cMachine?.interrupt(source, handler);
    });
    attached.set(number, stop);
  };

  const servoPulses = (servo: ServoState, time: number) => {
    if (servo.slot === null) return;
    const duty = (servo.micros * 1e-6) / SERVO_PERIOD;
    const current = pins[servo.slot]!.pwm;
    // A new width takes effect from the next pulse: keep the 50 Hz timing.
    const origin = current?.period === SERVO_PERIOD ? current.origin : time;
    startPulses(servo.slot, { duty, period: SERVO_PERIOD, origin }, time);
  };

  const servoCall = (method: string, object: number, args: readonly number[], time: number) => {
    let servo = servos.get(object);
    if (servo === undefined) {
      servo = { slot: null, min: SERVO_MIN_PULSE, max: SERVO_MAX_PULSE, micros: 1500 };
      servos.set(object, servo);
    }
    const toMicros = (angle: number) =>
      servo.min + (Math.max(0, Math.min(180, angle)) * (servo.max - servo.min)) / 180;
    switch (method) {
      case 'attach': {
        const slot = outputSlot(args[0]!, 'Servo.attach');
        if (args.length >= 3 && args[2]! > args[1]!) {
          servo.min = args[1]!;
          servo.max = args[2]!;
        }
        servo.slot = slot;
        servoPulses(servo, time);
        return 1;
      }
      case 'write': {
        // As in the real library, values below 544 are angles; larger ones are µs.
        const v = args[0]!;
        servo.micros = v < 544 ? toMicros(v) : Math.max(servo.min, Math.min(servo.max, v));
        servoPulses(servo, time);
        return 0;
      }
      case 'writeMicroseconds':
        servo.micros = Math.max(servo.min, Math.min(servo.max, args[0]!));
        servoPulses(servo, time);
        return 0;
      case 'read':
        return Math.round(((servo.micros - servo.min) * 180) / (servo.max - servo.min));
      case 'readMicroseconds':
        return Math.round(servo.micros);
      case 'attached':
        return servo.slot === null ? 0 : 1;
      case 'detach':
        if (servo.slot !== null) stopPulses(servo.slot, time);
        servo.slot = null;
        return 0;
    }
    throw new HostError('host', { reason: 'unknownMethod', method });
  };

  /** Where `pulseIn` has got to as the Pin changes (called for each input change). */
  const pulseEdge = (high: boolean, time: number): boolean => {
    const w = pulseWait;
    if (w === null || w.result !== null) return false;
    if (w.phase === 0 && high !== w.level) w.phase = 1;
    else if (w.phase === 1 && high === w.level) {
      w.phase = 2;
      w.start = time;
    } else if (w.phase === 2 && high !== w.level) {
      w.result = (time - w.start) * 1e6;
      return true;
    }
    return false;
  };

  /** Sends bytes on TX as real edges, after any still being sent. */
  const transmit = (bytes: readonly number[], time: number) => {
    if (bitTime === 0 || txSlot < 0) return;
    let t = Math.max(txFree, time);
    for (const byte of bytes) {
      if (t - time > TX_BACKLOG) break;
      // Start bit low, 8 data bits from the lowest, then the stop bit high.
      set(txSlot, 'low', t);
      for (let bit = 0; bit < 8; bit++)
        set(txSlot, (byte >> bit) & 1 ? 'high' : 'low', t + (bit + 1) * bitTime);
      set(txSlot, 'high', t + 9 * bitTime);
      t += 10 * bitTime;
    }
    txFree = t;
  };

  /** RX fell while idle: a start bit. Sample each bit in its middle. */
  const rxEdge = (c: LogicContext) => {
    if (bitTime === 0 || rxSlot < 0 || rxByte !== null || damaged.has(rxSlot)) return;
    const id = PIN_IDS[rxSlot]!;
    // A port wired straight to RX: the bus hub carries its bytes.
    const node = element?.inputs[id]?.node;
    if (node !== undefined && bus?.fedDirectly(node)) return;
    const high = c.inputs[id] ?? false;
    if (high || !(c.previous[id] ?? false)) return;
    rxSeq += 1;
    rxByte = { start: c.time, bits: 0, value: 0 };
    for (let bit = 0; bit <= 8; bit++)
      c.wake(c.time + (bit + 1.5) * bitTime, `rx:${generation}:${rxSeq}:${bit}`);
  };

  const rxSample = (c: LogicContext, seq: number, bit: number) => {
    const byte = rxByte;
    if (byte === null || seq !== rxSeq) return;
    const high = c.inputs[PIN_IDS[rxSlot]!] ?? false;
    if (bit < 8) {
      if (high) byte.value |= 1 << bit;
      byte.bits = bit + 1;
      return;
    }
    // The stop bit must be high, or it was noise (a framing error): drop it.
    rxByte = null;
    if (!high) return;
    libraries.serialReceive(0, byte.value, c.time);
    // A read waiting for bytes carries on now.
    if (running && libraries.waiting()) slice(c);
  };

  /** A port's name on this board (its UARTs, its USB socket, or an alias of one), or null. */
  const portName = (asked: string): string | null => {
    const port = board.portAliases?.[asked] ?? asked;
    return board.uarts.some((u) => u.port === port) || board.usb?.port === port ? port : null;
  };
  /**
   * Sends bytes message by message (ADR-0063). `edges` when C also sends them
   * through the bus hub or as real edges on TX (#185), so a C board doesn't take
   * them twice; a Python board or a USB link takes the message.
   */
  function sendSerial(port: string, data: string, time: number, edges = false) {
    ctx?.serialSend?.(port, data, bauds.get(port) ?? 0, time, edges);
  }
  const take = (port: string, count: number): string => {
    pythonArrived();
    const all = received.get(port) ?? '';
    received.set(port, all.slice(count));
    return all.slice(0, count);
  };

  const host: PythonHost = {
    // #279: a board's own Stimuli (the micro:bit's motion, a camera's picture).
    stimulus: (name) => ctx?.stimuli[name],
    pinMode(pin, mode, time) {
      const index = slotOf(pin, 'pinMode');
      if (mode === 'output' && table.inputOnly.has(index))
        throw new HostError('host', { reason: 'inputOnly', pin });
      const state = pins[index]!;
      stopPwm(index);
      state.mode = mode;
      // INPUT clears the pull-up; INPUT_PULLUP sets the latch, as on an AVR.
      if (mode === 'input') state.high = false;
      if (mode === 'inputPullup') state.high = true;
      drive(index, levelOf(state), time);
    },
    digitalWrite(pin, high, time) {
      const index = slotOf(pin, 'digitalWrite');
      const state = pins[index]!;
      stopPwm(index);
      state.high = high;
      if (state.mode === 'inputPullup' && !high) state.mode = 'input';
      drive(index, levelOf(state), time);
    },
    settleBeforeRead(time) {
      // The solver is still at the slice's start: a drive since then is unseen
      // however far the program's clock has run, so wait until just after it.
      if (!(settledAt > ctx!.time)) return undefined;
      return Math.max(settledAt, time + 1e-9);
    },
    digitalRead(pin) {
      const index = slotOf(pin, 'digitalRead');
      if (damaged.has(index)) return noise.nextUint32() % 2 === 1;
      return ctx!.inputs[PIN_IDS[index]!] ?? false;
    },
    analogWrite(pin, value, time) {
      const index = slotOf(pin, 'analogWrite');
      if (table.inputOnly.has(index)) throw new HostError('host', { reason: 'inputOnly', pin });
      const state = pins[index]!;
      // analogWrite makes the Pin an output, as on an Uno.
      state.mode = 'output';
      const v = Math.max(0, Math.min(255, Math.round(value)));
      stopPwm(index);
      // #279: a DAC Pin (the Due-style board's DAC0 and DAC1) gives a steady voltage, not PWM.
      const dac = board.io[index]?.dac;
      if (dac) {
        drive(index, `dac:${dac.min + ((dac.max - dac.min) * v) / 255}`, time);
        return;
      }
      if (!table.pwm.has(index) || v === 0 || v === 255) {
        state.high = table.pwm.has(index) ? v === 255 : v >= 128;
        drive(index, levelOf(state), time);
        return;
      }
      const frequency = table.fastPwm.has(index) ? pwmFrequencyFast : pwmFrequency;
      startPulses(index, { duty: v / 255, period: 1 / frequency, origin: poweredAt }, time);
    },
    analogRead(pin) {
      const index = analogSlotOf(pin);
      const c = ctx!;
      const supply = c.supply;
      const steps = table.adcSteps;
      if (damaged.has(index)) return noise.nextUint32() % steps;
      if (!(supply > 0)) return 0;
      const counts = Math.floor((c.voltage(PIN_IDS[index]!) / supply) * steps);
      return Math.max(0, Math.min(steps - 1, counts));
    },
    serialWrite(text, time, port) {
      // Python's print only reaches the Serial Monitor.
      if (language === 'python') ctx!.message({ type: 'serial', text, time });
      else libraries.serialWrite(text, time, port);
    },
    serialBegin(port, baud, time) {
      const name = portNames[port];
      if (name !== undefined && baud > 0) bauds.set(name, baud);
      libraries.serialBegin(port, baud, time);
      if (port !== 0 || !(baud > 0) || txSlot < 0 || rxSlot < 0) return;
      // `Serial`'s UART on its Pins (#185): TX idles high; RX listens.
      bitTime = 1 / baud;
      txFree = time;
      pins[txSlot]!.mode = 'output';
      pins[txSlot]!.high = true;
      drive(txSlot, 'high', time);
      pins[rxSlot]!.mode = 'input';
      pins[rxSlot]!.high = false;
      drive(rxSlot, 'float', time);
    },
    print(object, text, time) {
      libraries.print(object, text, time);
    },
    pwm(pin, duty, frequency, time) {
      const slot = outputSlot(pin, 'PWM');
      const state = pins[slot]!;
      if (!(duty > 0)) {
        stopPulses(slot, time);
        return;
      }
      if (duty >= 1 || !(frequency > 0)) {
        stopPwm(slot);
        state.mode = 'output';
        state.high = true;
        drive(slot, 'high', time);
        return;
      }
      startPulses(slot, { duty, period: 1 / frequency, origin: time }, time);
    },
    uartOpen(port, baud) {
      const name = portName(port);
      if (name !== null) bauds.set(name, baud);
      // A UART's TX idles HIGH once it is open (#247: a module on it reads that).
      const u = name === null ? undefined : board.uarts.find((x) => x.port === name);
      const slot = u ? PIN_IDS.indexOf(u.tx) : -1;
      if (slot >= 0 && pythonPorts.has(u!.port) && ctx) {
        pins[slot]!.mode = 'output';
        pins[slot]!.high = true;
        drive(slot, 'high', ctx.time);
        pythonOpenedAt.set(u!.port, ctx.time);
      }
      return name;
    },
    uartWrite(port, data, time) {
      sendSerial(port, data, time);
      // And to the modules on its Pins (#247).
      const name = board.portAliases?.[port] ?? port;
      const hub = pythonPorts.get(name);
      if (!hub || !bus) return;
      // TX went HIGH as the port opened, this instant: the solver sees it a moment
      // later. And a write waits for the bytes before it to leave, as the UART's FIFO does.
      const opened = pythonOpenedAt.get(name);
      const start = Math.max(
        time,
        opened !== undefined && ctx ? opened + SETTLE_TIME : time,
        pythonTxFreeAt.get(name) ?? time,
      );
      pythonTxFreeAt.set(name, start + (data.length * 10) / (bauds.get(name) ?? 9600));
      if (start > time && ctx) at(start, (t) => bus.send(hub, data, t, true));
      else bus.send(hub, data, time, true);
    },
    uartBuffer: (port) => {
      pythonArrived();
      return received.get(port) ?? '';
    },
    uartTake: take,
    // Python's `I2C`, `dht`, `ssd1306` and `mpr121` use the same Built-in libraries as C (#172–#174, #242).
    library: (name, object, args, time) => {
      const call = { name, object, argCount: args.length, returns: true };
      return inputs.call(call, args, time) ?? libraries.call(call, args, time);
    },
    i2cScan: (time) => libraries.i2cScan(time),
    watchPin: (pin, listener) => {
      const slot = table.byNumber.get(pin);
      return slot === undefined ? () => undefined : watchSlot(slot, listener);
    },
    at: (time, fn) => at(time, fn),
    // MicroPython's `machine.SPI` (#221, ADR-0082) uses the same `MachineSPI` library as
    // the C screen libraries' buses; nothing answering reads 0xFF (MISO floating high).
    spiTransfer(bus, data, time) {
      const object = pythonSpiObject(bus, time);
      const back = libraries.call(
        { name: 'MachineSPI.transfer', object, argCount: data.length, returns: true },
        data,
        time,
      );
      return typeof back === 'string' ? Array.from(back, (c) => c.charCodeAt(0)) : null;
    },
    spiPins(bus, time) {
      const object = pythonSpiObject(bus, time);
      const pins = libraries.call(
        { name: 'MachineSPI.pins', object, argCount: 0, returns: true },
        [],
        time,
      );
      return typeof pins === 'string' ? pins.split(',').map(Number) : [-1, -1, -1];
    },
    // `neopixel` (#233): the colours go down the Pin's addressable-LED line, as
    // Adafruit_NeoPixel sends them; the board's own addressable LED also lights.
    neopixelWrite(pin, data, time, bpp = 3) {
      const object = PYTHON_PIXELS + pin;
      const count = Math.floor(data.length / bpp);
      const call = (name: string, args: readonly number[]) =>
        libraries.call(
          { name: `Adafruit_NeoPixel.${name}`, object, argCount: args.length, returns: true },
          args,
          time,
        );
      if (!pythonPixels.has(pin) || pythonPixels.get(pin) !== count) {
        pythonPixels.set(pin, count);
        call('new', [count, pin, 0]);
      }
      for (let i = 0; i < count; i++)
        call('setPixelColor', [i, data[i * bpp + 1]!, data[i * bpp]!, data[i * bpp + 2]!]);
      call('show', []);
      if (!board.ledAddressable || pin !== board.ledBuiltin) return;
      const slot = slotOf(pin, 'NeoPixel');
      const state = pins[slot]!;
      stopPwm(slot);
      state.mode = 'output';
      state.high = data.slice(0, 3).some((b) => b > 0);
      drive(slot, levelOf(state), time);
    },
    // `spidev` on a Single-board computer (#227): one transaction on the SPI bus (#221,
    // ADR-0082) with its chip select (CE0 GPIO 8, CE1 GPIO 7) LOW; with nothing answering,
    // MISO (GPIO 9 on the Pi-style board, pulled down) reads 0x00.
    spidevTransfer(bus, device, data, settings, time) {
      const object = pythonSpiObject(
        {
          id: bus,
          baudrate: settings.speedHz,
          polarity: (settings.mode >> 1) & 1,
          phase: settings.mode & 1,
          bits: 8,
          firstbit: 'msb',
        },
        time,
      );
      const cs = PI_SPI_CHIP_SELECTS[device];
      const select = (high: boolean) => {
        if (cs === undefined || !table.byNumber.has(cs)) return;
        const slot = slotOf(cs, 'spidev');
        const state = pins[slot]!;
        stopPwm(slot);
        state.mode = 'output';
        state.high = high;
        drive(slot, high ? 'high' : 'low', time);
      };
      select(false);
      const back = libraries.call(
        { name: 'MachineSPI.transfer', object, argCount: data.length, returns: true },
        data,
        time,
      );
      select(true);
      return typeof back === 'string'
        ? Array.from(back, (c) => c.charCodeAt(0))
        : data.map(() => 0x00);
    },
    call(call, hostArgs, time) {
      // #279: deep sleep, from C's `ESP.deepSleep(µs)` or MicroPython's `machine.deepsleep(ms)`.
      if (call.name === 'EspClass.deepSleep' || call.name === 'machine.deepsleep') {
        const us = Number(hostArgs[0] ?? 0);
        sleepUntil = us > 0 ? time + us / 1e6 : Infinity;
        return { wait: time + 1e-6 };
      }
      if (call.name === 'EspClass.getFreeHeap') return Math.round(board.ramKB * 1024 * 0.6);
      if (call.name === 'EspClass.getChipId') return 0x00c0ffee;
      if (call.name === 'EspClass.restart') {
        sleepUntil = time + 1e-3;
        selfWake = true;
        return { wait: time + 1e-6 };
      }
      const dot = call.name.indexOf('.');
      if (dot > 0 && call.name.slice(0, dot) === 'Servo') {
        return servoCall(call.name.slice(dot + 1), call.object, hostArgs as number[], time);
      }
      const stepped = steppers.call(call.name, call.object, hostArgs as number[], time);
      if (stepped !== undefined) return stepped;
      const shifted = shifts.call(call.name, hostArgs as number[], time);
      if (shifted !== undefined) return shifted ?? undefined;
      const shielded = shields.call(call.name, call.object, hostArgs as number[], time);
      if (shielded !== undefined) return shielded;
      const result = inputs.call(call, hostArgs, time) ?? libraries.call(call, hostArgs, time);
      if (result !== undefined) return result ?? undefined;
      // The rest take numbers only.
      const args = hostArgs as readonly number[];
      // #239: math.h functions, worked out in single precision as on the boards.
      const maths = MATH_FUNCTIONS[call.name];
      if (maths) return Math.fround(maths(args[0]!, args[1]!));
      switch (call.name) {
        case 'tone': {
          const slot = outputSlot(args[0]!, 'tone');
          const frequency = args[1]!;
          if (!(frequency > 0)) {
            stopPulses(slot, time);
            return;
          }
          startPulses(slot, { duty: 0.5, period: 1 / frequency, origin: time }, time);
          const duration = args[2] ?? 0;
          if (duration > 0) {
            const g = pins[slot]!.generation;
            ctx!.wake(time + duration / 1000, `tone:${slot}:${generation}:${g}`);
          }
          return;
        }
        case 'noTone': {
          const slot = outputSlot(args[0]!, 'noTone');
          stopPulses(slot, time);
          return;
        }
        case 'digitalPinToInterrupt':
          return interruptOf(args[0]!);
        case 'attachInterrupt':
          attachInterrupt(args[0]!, args[1]!, args[2]!);
          return;
        case 'detachInterrupt':
          detachInterrupt(args[0]!);
          return;
        case 'pulseIn': {
          const slot = slotOf(args[0]!, 'pulseIn');
          const w = pulseWait;
          if (w !== null && w.slot === slot) {
            if (w.result !== null) {
              pulseWait = null;
              return Math.round(w.result);
            }
            if (time >= w.deadline - 1e-12) {
              pulseWait = null;
              return 0;
            }
            return { wait: w.deadline };
          }
          const level = args[1] !== 0;
          const timeout = args.length >= 3 ? args[2]! / 1e6 : PULSE_IN_TIMEOUT;
          const now = damaged.has(slot) ? false : (ctx!.inputs[PIN_IDS[slot]!] ?? false);
          pulseWait = {
            slot,
            level,
            deadline: time + timeout,
            // Already in the pulse? Wait for it to end first, as the real pulseIn does.
            phase: now === level ? 0 : 1,
            start: 0,
            result: null,
          };
          return { wait: time + timeout };
        }
      }
      throw new HostError('host', { reason: 'unknownFunction', name: call.name });
    },
  };

  /** Keypad, Encoder and Adafruit_MPR121 (#242): on the board's Pins and `Wire`. */
  const inputs = inputLibraries({
    pinMode: (pin, mode, time) => host.pinMode(pin, mode, time),
    digitalWrite: (pin, high, time) => host.digitalWrite(pin, high, time),
    digitalRead: (pin, time) => host.digitalRead(pin, time),
    settleBeforeRead: (time) => host.settleBeforeRead?.(time),
    watchPin: (pin, listener) => host.watchPin!(pin, listener),
    wire: (name, args, time) =>
      libraries.call({ name, object: 0, argCount: args.length, returns: true }, args, time),
  });

  const slice = (c: LogicContext) => {
    if (!machine || !(running || ended)) return;
    ctx = c;
    let end: SliceEnd | PySliceEnd;
    try {
      end = machine.run(c.time);
    } finally {
      ctx = null;
    }
    // #279: the Program asked for deep sleep.
    if (sleepUntil !== null) {
      const until = sleepUntil;
      sleepUntil = null;
      enterSleep(c, until);
      return;
    }
    // `ctx` is cleared above; wake and message through `c` directly.
    if (end.type === 'end') {
      // The Program ran to its end: the Pins keep their levels, and its IRQs and timers
      // still run. A Python board's REPL takes over (ADR-0083), and runs any command
      // typed meanwhile.
      running = false;
      ended = true;
      startRepl(c);
      if (machine.interruptPending) c.wake(c.time, `cpu:${generation}:${++sliceWake}`);
      return;
    }
    if (end.type === 'error') {
      running = false;
      ended = false;
      const at = locate(files, end.error.line);
      c.message({
        type: 'error',
        code: end.error.code,
        line: at.line,
        ...(files.length > 1 && at.line > 0 && { file: at.file }),
        data: end.error.data,
        time: end.time,
      });
      startRepl(c);
      return;
    }
    lastEnd = end.type;
    sliceWake += 1;
    // A handler asked for by the Program itself (micropython.schedule): run it now.
    c.wake(machine.interruptPending ? c.time : end.resumeAt, `cpu:${generation}:${sliceWake}`);
  };

  /** Calls the listeners of every Pin that changed, then runs any handler they asked for. */
  const pinEdges = (c: LogicContext) => {
    ctx = c;
    try {
      for (const [slot, set] of listeners) {
        if (set.size === 0 || damaged.has(slot)) continue;
        const id = PIN_IDS[slot]!;
        const high = c.inputs[id] ?? false;
        if (high === (c.previous[id] ?? false)) continue;
        for (const listener of [...set]) listener(high, c.time);
      }
    } finally {
      ctx = null;
    }
  };

  /**
   * A Python board's REPL (ADR-0083): on once its Program has ended or failed,
   * so the Run goes on and the Serial monitor's lines run as Python. A command
   * waiting to run starts in the next slice.
   */
  const startRepl = (c: LogicContext) => {
    if (!python) return;
    ctx = c;
    try {
      python.startRepl();
    } finally {
      ctx = null;
    }
    if (python.replPending) {
      running = true;
      sliceWake += 1;
      c.wake(c.time, `cpu:${generation}:${sliceWake}`);
    }
  };

  /** The ACT light's Pin slot (a Single-board computer's on-board LED), if it has one. */
  const actSlot = table.byNumber.get(board.ledBuiltin);
  /** ACT flashes 5 times a second while booting. */
  const BOOT_BLINK = 0.1;

  /** Starts the Program: now, or after the board's pretend boot. */
  const start = (c: LogicContext) => {
    running = true;
    ended = false;
    lastEnd = null;
    const boot = board.bootTime ?? 0;
    if (boot > 0) {
      booting = true;
      c.wake(c.time + boot, `boot:${generation}`);
      if (actSlot !== undefined) bootBlink(c, true);
      return;
    }
    slice(c);
  };

  /** Flashes the ACT light while booting. */
  const bootBlink = (c: LogicContext, on: boolean) => {
    if (actSlot === undefined) return;
    ctx = c;
    try {
      pins[actSlot]!.mode = 'output';
      set(actSlot, on ? 'high' : 'low', c.time);
    } finally {
      ctx = null;
    }
    c.wake(c.time + BOOT_BLINK, `act:${generation}:${on ? 0 : 1}`);
  };

  /**
   * A Microcontroller chip's RESET Pin (#269, ADR-0098): held LOW, the chip
   * stops with every Pin floating; let go, it starts again from the top.
   */
  const hasReset = element?.inputs.RESET !== undefined;
  /** A chip with no working clock (#269, `clockStopped` from the netlist) never starts. */
  const clockStopped = (params.clockStopped ?? 0) > 0;

  /** Power-up, or every reset Pin let go (#279): the Program starts again from the top. */
  const powerUp = (c: LogicContext) => {
    generation += 1;
    booting = false;
    poweredAt = c.time;
    settledAt = 0;
    servos.clear();
    pulseWait = null;
    ended = false;
    listeners.clear();
    timers.clear();
    attached.clear();
    libraries.reset();
    inputs.reset();
    steppers.reset();
    shifts.reset();
    shields.reset();
    received.clear();
    pythonArriving = [];
    pythonOpenedAt.clear();
    pythonTxFreeAt.clear();
    bauds.clear();
    bitTime = 0;
    txFree = 0;
    rxByte = null;
    driven.fill(undefined);
    for (const state of pins) {
      state.mode = 'input';
      state.high = false;
      state.pwm = null;
      state.generation += 1;
    }
    cMachine = null;
    python = null;
    replInbox = '';
    if (!compiled.ok) {
      running = false;
      const first = compiled.errors[0];
      c.message({
        type: 'error',
        code: 'compile',
        line: first?.line ?? 0,
        ...(first?.file !== undefined && { file: first.file }),
        data: {},
      });
      return;
    }
    const pinsOf = {
      digital: (pin: number) => table.byNumber.has(pin),
      analog: (pin: number) => table.adcByNumber.has(pin) || table.adcByChannel.has(pin),
    };
    const code = compiled.program;
    if ('functions' in code) machine = cMachine = new Machine(code, host, { pins: pinsOf });
    else {
      const pythonBoard: PythonBoard = {
        adcBits: board.adcBits,
        ledBuiltin: board.ledBuiltin,
        ...pinsOf,
        interrupt: (pin) => interruptPins.includes(pin),
        chip: board.chip,
        logicVoltage: board.logicVoltage,
        inputOnly: (pin) => {
          const slot = table.byNumber.get(pin);
          return slot !== undefined && table.inputOnly.has(slot);
        },
        touch: (pin) => board.io.some((io) => io.number === pin && io.touch),
        ...(board.pythonPins && { pinNames: board.pythonPins }),
      };
      python = createPythonMachine(code, host, pythonBoard, board.pythonModules ?? [], {
        userModules: 'modules' in compiled ? compiled.modules : new Map(),
        fileNames: files.map((f) => f.name),
      });
      machine = python;
    }
    // #279: a reset Pin held LOW keeps the chip in reset until it is let go.
    asleep = false;
    selfWake = false;
    sleepUntil = null;
    inReset = resetHeld(c);
    // No clock, or a reset Pin or a chip's RESET held LOW: it waits (#269, #279).
    if (inReset || clockStopped || (hasReset && c.inputs.RESET === false)) {
      running = false;
      return;
    }
    start(c);
  };

  // ---- #279: reset Pins and deep sleep ------------------------------------------

  /** Whether a reset Pin (an ESP8266's RST or CH_PD) is held LOW. */
  const resetHeld = (c: LogicContext): boolean =>
    (board.resetPins ?? []).some((pin) => !(c.inputs[pin] ?? false));

  /** Stops the Program and floats every Pin (reset held, or deep sleep). */
  const halt = (c: LogicContext) => {
    generation += 1;
    running = false;
    ended = false;
    booting = false;
    listeners.clear();
    timers.clear();
    ctx = c;
    try {
      pins.forEach((state, slot) => {
        stopPwm(slot);
        state.mode = 'input';
        state.high = false;
        state.pwm = null;
        state.generation += 1;
        set(slot, 'float', c.time);
      });
    } finally {
      ctx = null;
    }
  };

  /** A reset Pin changed: hold the chip in reset, or start it again. True when it did either. */
  const resetChanged = (c: LogicContext): boolean => {
    if (!board.resetPins?.length) return false;
    const held = resetHeld(c);
    if (held && !inReset) {
      inReset = true;
      asleep = false;
      halt(c);
      return true;
    }
    if (!held && inReset) {
      powerUp(c);
      return true;
    }
    return false;
  };

  /** Goes into deep sleep until `sleepUntil` (never, if Infinity). */
  const enterSleep = (c: LogicContext, until: number) => {
    halt(c);
    asleep = true;
    if (Number.isFinite(until)) c.wake(until, `sleep:${generation}`);
  };

  /**
   * The end of a deep sleep: an ESP8266 pulses its wake GPIO LOW, which resets
   * it only if wired to RST; a chip without one (an ESP32) starts again itself.
   */
  const wakeFromSleep = (c: LogicContext) => {
    const slot =
      board.deepSleepWake === undefined ? undefined : table.byNumber.get(board.deepSleepWake);
    if (slot === undefined || selfWake) {
      powerUp(c);
      return;
    }
    ctx = c;
    try {
      pins[slot]!.mode = 'output';
      set(slot, 'low', c.time);
    } finally {
      ctx = null;
    }
    c.wake(c.time + 1e-3, `sleepRelease:${generation}:${slot}`);
  };

  return {
    update(c, cause) {
      if (cause.type === 'power') {
        powerUp(c);
        return;
      }
      // #279: a reset Pin held or let go.
      if (cause.type === 'inputs' && resetChanged(c)) return;
      // #269: a Microcontroller chip's RESET held LOW stops it; let go, it starts again.
      if (
        cause.type === 'inputs' &&
        hasReset &&
        c.inputs.RESET !== c.previous.RESET &&
        !clockStopped
      ) {
        if (c.inputs.RESET === false) halt(c);
        else powerUp(c);
        return;
      }
      if (cause.type === 'inputs') {
        if (!running && !ended) return;
        if (running) rxEdge(c);
        if (listeners.size > 0) pinEdges(c);
        // A pulseIn waiting on this Pin: its pulse may have ended, so run the program now.
        let wanted = machine?.interruptPending === true && !booting;
        const w = pulseWait;
        if (w !== null && running) {
          const id = PIN_IDS[w.slot]!;
          const high = c.inputs[id] ?? false;
          if (high !== (c.previous[id] ?? false) && pulseEdge(high, c.time)) wanted = true;
        }
        if (wanted) slice(c);
        return;
      }
      if (cause.type !== 'wake') return;
      const [kind, ...rest] = cause.tag.split(':');
      if (kind === 'serial' && python?.repl && replInbox !== '') {
        // Lines typed at the REPL (ADR-0083): echoed now, and a command runs at once.
        const text = replInbox;
        replInbox = '';
        ctx = c;
        try {
          python.replInput(text);
        } finally {
          ctx = null;
        }
        if (!running && python.replPending) {
          running = true;
          slice(c);
        }
        return;
      }
      if (kind === 'serial' || kind === 'uart') {
        // Bytes arrived: a read waiting for them carries on now, as does a Program polling
        // for them (a budget slice); one in a delay or sleep waits for its time.
        if (running && !booting && (libraries.waiting() || lastEnd === 'budget')) slice(c);
        return;
      }
      if (kind === 'boot' || kind === 'act') {
        if (Number(rest[0]) !== generation || !booting) return;
        if (kind === 'act') {
          bootBlink(c, rest[1] === '1');
          return;
        }
        // Booted: ACT stays on while the Program runs, and the Program starts.
        booting = false;
        if (actSlot !== undefined) {
          ctx = c;
          try {
            pins[actSlot]!.high = true;
            set(actSlot, 'high', c.time);
          } finally {
            ctx = null;
          }
        }
        slice(c);
        return;
      }
      // #279: the end of a deep sleep, and the wake GPIO let go again.
      if (kind === 'sleep') {
        if (Number(rest[0]) === generation && asleep) wakeFromSleep(c);
        return;
      }
      if (kind === 'sleepRelease') {
        const [gen, slot] = rest.map(Number) as [number, number];
        if (gen !== generation) return;
        ctx = c;
        try {
          set(slot, 'float', c.time);
        } finally {
          ctx = null;
        }
        return;
      }
      if (kind === 'rx') {
        const [gen, seq, bit] = rest.map(Number) as [number, number, number];
        if (gen === generation) rxSample(c, seq, bit);
        return;
      }
      if (kind === 'at') {
        const [gen, id] = rest.map(Number) as [number, number];
        const fn = timers.get(id);
        if (gen !== generation || fn === undefined) return;
        timers.delete(id);
        ctx = c;
        try {
          fn(c.time);
        } finally {
          ctx = null;
        }
        if (machine?.interruptPending && !booting) slice(c);
        return;
      }
      if (kind === 'cpu') {
        if (Number(rest[0]) === generation && Number(rest[1]) === sliceWake) slice(c);
        return;
      }
      if (kind === 'tone') {
        const [slot, gen, pinGen] = rest.map(Number) as [number, number, number];
        if (gen !== generation || pins[slot]?.generation !== pinGen) return;
        ctx = c;
        try {
          stopPulses(slot, c.time);
        } finally {
          ctx = null;
        }
        return;
      }
      if (kind === 'pwm') {
        const [pin, gen, pinGen] = rest.map(Number) as [number, number, number];
        if (gen !== generation || pins[pin]?.generation !== pinGen) return;
        ctx = c;
        try {
          pwmStep(pin, c.time);
        } finally {
          ctx = null;
        }
      }
    },
    damage(input) {
      const slot = PIN_IDS.indexOf(input);
      if (slot < 0) return;
      damaged.add(slot);
    },
    serialInput(text, time) {
      // Text typed in the Serial Monitor arrives on the board's Serial port (#171),
      // or, once a Python board's Program has ended, at its REPL (ADR-0083).
      if (python?.repl) replInbox += text;
      else if (language === 'c') libraries.serialInput(text, time);
      else if (monitorPort !== null)
        received.set(monitorPort, (received.get(monitorPort) ?? '') + text);
    },
    serialReceive(port, data, time, edges) {
      if (language === 'python') {
        received.set(port, (received.get(port) ?? '') + data);
        return;
      }
      // A C board has bytes C sent already, through the bus hub or its RX Pin (#185).
      if (edges) return;
      const index = portNames.indexOf(port);
      if (index < 0) return;
      for (const ch of data) libraries.serialReceive(index, ch.charCodeAt(0), time);
    },
    // Booting (#178), and the running line for the Flow chart's highlight (#189, ADR-0070).
    report: (): Readonly<Record<string, number | boolean>> =>
      machine && running && !booting
        ? {
            running,
            booting,
            // In the file it is in (ADR-0083): `file` and `entryFile` are places in the Program.
            line: lineInFile(machine.currentLine),
            file: fileIndexOf(machine.currentLine),
            entryLine: lineInFile(machine.entryLine),
            entryFile: fileIndexOf(machine.entryLine),
            ...libraries.report(),
            ...(params.clockHz !== undefined && { clockHz: params.clockHz }),
          }
        : {
            running,
            booting,
            ...libraries.report(),
            ...(params.clockHz !== undefined && { clockHz: params.clockHz }),
          },
  };
}
