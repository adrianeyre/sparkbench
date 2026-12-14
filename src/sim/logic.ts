import type { DigitalBlockElement, DigitalLogic, ScreenFormat, StimulusValue } from '../model';
import type { BusFrame, BusHub, BusTrace } from './bus';
import { dhtSensor, i2cDevice } from './devices';
import { hd44780, ledChain, spiDevice, tm1637 } from './panels';
import { apds9960Sensor, bh1750Sensor, tcs3200Sensor, tcs34725Sensor } from './light-sensors';
import type { OutputLevel } from './digital';
import type { RadioLinkKind, RadioLoss } from './radio';
import { dfplayer, hc05Module, nrf24Radio } from './comms-devices';
import { microcontroller } from './microcontroller';
import { soundModule } from './sound';
import { dimmer, pirSwitch, timerSwitch } from './household-logic';
import { irLed, irReceiver, irRemote } from './ir';
import { flasher, laserEmitter, laserReceiver } from './laser';
import { rotaryEncoder } from './input-devices';
import { ds1307Clock, ds3231Clock, gpsModule, rc522Reader } from './clock-gps-rfid';
import { flowSensor, hx711 } from './force-sensors';
import { analogMux, shiftRegister165, shiftRegister595 } from './shift-mux';
import { sdCard, type SdCardFile } from './sd-card';
import { radarMotion } from './motion-sensors';
import { ds18b20Sensor, gasHeater, max6675Sensor } from './temperature-sensors';
// #284 displays and meters
import { panelMeter, vfdTube } from './displays-meters';
import { usbSerialAdapter } from './usb-serial';
import { adc0804, dac0808, dataSpiDevice, isDataSpiKind } from './data-converters';
// #287 audio modules
import { i2sAmplifier, isAudioSpiKind, isd1820, vs1053Device } from './audio-modules';
import { rs485Transceiver } from './rs485';
import {
  adder4,
  bcdDecoder,
  busTransceiver,
  decadeCounter,
  decadeDisplayCounter,
  decoder3to8,
  magnitudeComparator,
  mux2,
  octalLatch,
  presetCounter,
  rippleCounter,
} from './logic-chips';
import {
  continuousServo,
  hallEncoder,
  motorBridge,
  pwmDriver,
  stepDriver,
  stepperRotor,
} from './motors';
import { shieldLatch } from './shield-latch';
// #282 light, motion and distance sensors.
import {
  as7341Sensor,
  bno055Sensor,
  ina226Sensor,
  mpu9250Sensor,
  paj7620Sensor,
  slotEncoder,
  tfLunaSensor,
  tsl2561Sensor,
  veml7700Sensor,
} from './precision-sensors';
// #281 body, temperature and air sensors
import {
  amg8833Sensor,
  dustSensor,
  ecgMonitor,
  max31865Sensor,
  mhz19Sensor,
  mlx90614Sensor,
  pms5003Sensor,
  pulseSensor,
  scd40Sensor,
} from './body-air-sensors';
// #285 wireless modules
import {
  ask433Receiver,
  ask433Transmitter,
  hc06Module,
  hm10Module,
  loraRadio,
} from './wireless-modules';
// #283 liquid, weather, sound and other sensors
import {
  analogMic,
  fingerprintReader,
  geigerTube,
  inmp441,
  liquidProbe,
  ov7670,
  reedPulser,
} from './more-sensors';
// #286 wired and network comms
import {
  mcp2515Chip,
  pn532Chip,
  rdm6300Reader,
  sim800lModem,
  tea5767Chip,
  w5500Chip,
} from './wired-comms';
import {
  barGraph,
  bridgeVco,
  liIonCharger,
  phaseComparator,
  thermalLimit,
  toneDecoder,
} from './analogue-power';
import { usbSerial, rs232 } from './drivers';
import { esc, motorSense, pcFan } from './big-actuators';

/**
 * Behavioural models for digital blocks (ADR-0005, ADR-0014): gates,
 * flip-flops, the 74HC393 counter, the 555's control logic, a servo's pulse
 * decoder, a Hall-effect switch, an HC-SR04-style ultrasonic sensor, an
 * L293D-style motor driver, a buzzer and a sound module (`sound.ts`). Each
 * reacts to its comparator inputs, Stimuli and timers and asks for output
 * changes; the engine adds the propagation delay and drives the analog side.
 */
export interface LogicContext {
  readonly time: number;
  /** Comparator states now (true = high, or 'past the reference' for a comparator). */
  readonly inputs: Readonly<Record<string, boolean>>;
  /** Comparator states before this change. */
  readonly previous: Readonly<Record<string, boolean>>;
  readonly stimuli: Readonly<Record<string, StimulusValue>>;
  readonly params: Readonly<Record<string, number>>;
  readonly outputs: Readonly<Record<string, OutputLevel>>;
  /** Supply voltage across the block's power Pins (V). */
  readonly supply: number;
  /** An input's voltage relative to the block's ground (V): a microcontroller's ADC (#99). */
  voltage(input: string): number;
  /** Drives an output high or low after the propagation delay (+ `extraDelay`). */
  drive(output: string, high: boolean, extraDelay?: number): void;
  /** Sets an output to any level (including float and pull-up) after the delay (+ `extraDelay`). */
  set(output: string, level: OutputLevel, extraDelay?: number): void;
  /** Sends serial text, an error, a screen's frame or a network request to the page. `time` defaults to now. */
  message(message: LogicMessage): void;
  /** Lets an output float (high impedance) after the propagation delay. */
  release(output: string): void;
  /**
   * #277: sets a 'resistance' output's ohms or a 'current' output's amps
   * after the propagation delay (+ `extraDelay`): a digital pot's wiper, a
   * DAC's output current.
   */
  analog?(output: string, value: number, extraDelay?: number): void;
  /**
   * Sends bytes out of one of the block's serial ports (ADR-0063, #171): they
   * reach every other board whose receiving port is joined to it, after the
   * time the bytes take at `baud` (0 when the Program never set one).
   * `edges`: the sender also sends them as real edges on its UART's TX Pin
   * (a C board, #185), so a board decoding those needn't take them twice.
   */
  serialSend?(port: string, data: string, baud: number, time: number, edges?: boolean): void;
  /** Calls `update` again at `time` with a `wake` cause. */
  wake(time: number, tag: string): void;
}

/** What a block sends to the page (see `DigitalMessage`), without its Component. */
export type LogicMessage =
  | { readonly type: 'serial'; readonly text: string; readonly time?: number }
  | {
      readonly type: 'error';
      readonly code: string;
      readonly line: number;
      /** The Program file `line` is in, for a Program of several files (ADR-0083). */
      readonly file?: string;
      readonly data: Readonly<Record<string, string | number>>;
      readonly time?: number;
    }
  /** A screen's frame (#173, #229–#231): sent when it changes, at most once a frame. */
  | {
      readonly type: 'screen';
      /** The pixels, base64, in `format`'s layout (see `model/screen-frame.ts`). */
      readonly frame: string;
      readonly width: number;
      readonly height: number;
      readonly format?: ScreenFormat;
      readonly palette?: readonly number[];
      readonly on: boolean;
      readonly inverted: boolean;
      /** The text the board printed into this frame, for Step checks (#184). */
      readonly text: string;
      readonly time?: number;
    }
  /** An addressable-LED chain's colours (#233): 0xRRGGBB each, already scaled by brightness. */
  | { readonly type: 'leds'; readonly colours: readonly number[]; readonly time?: number }
  /** Bus messages on the board's lines (ADR-0082), for the oscilloscope's idealised waveform. */
  | { readonly type: 'busTrace'; readonly traces: readonly BusTrace[]; readonly time?: number }
  /** The files on a microSD card module's card (#248, ADR-0107), for the SD card panel. */
  | {
      readonly type: 'sdCard';
      readonly inserted: boolean;
      readonly files: readonly SdCardFile[];
      readonly folders: readonly string[];
      readonly time?: number;
    }
  /** A radio message (#223, ADR-0084), for the Network monitor: sent, and who took it. */
  | {
      readonly type: 'radio';
      readonly link: RadioLinkKind;
      readonly from: string;
      readonly to: readonly string[];
      readonly bytes: readonly number[];
      readonly lost?: RadioLoss;
      readonly time?: number;
    }
  /** An HTTP request to the pretend server (#179), for the Network monitor. */
  | {
      readonly type: 'network';
      readonly method: 'GET' | 'POST';
      readonly path: string;
      readonly body: string;
      readonly status: number;
      readonly time?: number;
    }
  /** An RS-485 or CAN frame (#270), for the Network monitor. */
  | { readonly type: 'busFrame'; readonly frame: BusFrame; readonly time?: number }
  /** Samples an I2S amplifier played (#270), for the page's audio context (ADR-0042). */
  | {
      readonly type: 'audio';
      readonly rate: number;
      readonly samples: readonly number[];
      readonly time?: number;
    }
  // #279: a native-USB board typing into the pretend computer's text box, or moving its pointer.
  /** Text to add to the text box; `\b` takes the last character away. */
  | { readonly type: 'keyboard'; readonly text: string; readonly time?: number }
  | {
      readonly type: 'mouse';
      readonly dx: number;
      readonly dy: number;
      readonly wheel: number;
      /** Left-button clicks in this message. */
      readonly clicks: number;
      readonly time?: number;
    };

/** What a logic model is given besides its params: the Run's bus hub (ADR-0063). */
export interface LogicEnvironment {
  readonly bus: BusHub | null;
}

export type LogicCause =
  | { readonly type: 'power' }
  | { readonly type: 'inputs' }
  | { readonly type: 'stimulus'; readonly name: string }
  /** A Setting changed the block's params during the Run. */
  | { readonly type: 'params' }
  | { readonly type: 'wake'; readonly tag: string };

export interface LogicModel {
  update(ctx: LogicContext, cause: LogicCause): void;
  /** One of the block's input Pins was damaged by over-voltage (#164): it now reads as unknown. */
  damage?(input: string): void;
  /** Text from the Serial Monitor (#171): arrives on the board's first serial port. */
  serialInput?(text: string, time: number): void;
  /** Bytes from another board arrived on serial port `port` (ADR-0063). */
  serialReceive?(port: string, data: string, time: number, edges?: boolean): void;
  /** Extra state reported with each sample (e.g. a servo's angle). */
  report?(time: number): Readonly<Record<string, number | boolean>>;
  /** The block's supply fell below its power-off voltage (#273: a laser stops lasing). */
  powerOff?(time: number): void;
}

const rising = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === true && ctx.previous[input] === false;
const falling = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === false && ctx.previous[input] === true;

function gate(fn: (a: boolean, b: boolean) => boolean): () => LogicModel {
  return () => ({
    update(ctx) {
      ctx.drive('y', fn(ctx.inputs.a ?? false, ctx.inputs.b ?? false));
    },
  });
}

/**
 * One half of a 74HC74: a rising-edge D flip-flop with active-low preset and
 * clear. Both low gives Q = Q̄ = high, as the datasheet says.
 */
function dFlipFlop(): LogicModel {
  let q = false;
  return {
    update(ctx, cause) {
      const pre = !(ctx.inputs.pre ?? true);
      const clr = !(ctx.inputs.clr ?? true);
      if (pre && clr) {
        ctx.drive('q', true);
        ctx.drive('qn', true);
        return;
      }
      if (pre) q = true;
      else if (clr) q = false;
      else if (cause.type === 'inputs' && rising(ctx, 'clk')) q = ctx.inputs.d ?? false;
      else if (cause.type !== 'power' && cause.type !== 'inputs') return;
      ctx.drive('q', q);
      ctx.drive('qn', !q);
    },
    report: () => ({ q }),
  };
}

/**
 * One half of a 74HC112: a falling-edge JK flip-flop with active-low preset
 * and clear. J K = 00 holds, 01 resets, 10 sets, 11 toggles.
 */
function jkFlipFlop(): LogicModel {
  let q = false;
  return {
    update(ctx, cause) {
      const pre = !(ctx.inputs.pre ?? true);
      const clr = !(ctx.inputs.clr ?? true);
      if (pre && clr) {
        ctx.drive('q', true);
        ctx.drive('qn', true);
        return;
      }
      if (pre) q = true;
      else if (clr) q = false;
      else if (cause.type === 'inputs' && falling(ctx, 'clk')) {
        const j = ctx.inputs.j ?? false;
        const k = ctx.inputs.k ?? false;
        if (j && k) q = !q;
        else if (j) q = true;
        else if (k) q = false;
      } else if (cause.type !== 'power' && cause.type !== 'inputs') return;
      ctx.drive('q', q);
      ctx.drive('qn', !q);
    },
    report: () => ({ q }),
  };
}

export const COUNTER_BITS = 4;

/**
 * One half of a 74HC393: a 4-bit binary ripple counter that counts on the
 * falling edge of its clock and clears while MR is high. Each stage clocks
 * the next, so a bit that falls makes the next bit toggle one stage delay
 * later: 0111 → 0110 → 0100 → 0000 → 1000, as on the datasheet.
 */
function binaryCounter(): LogicModel {
  let count = 0;
  const driveAll = (ctx: LogicContext) => {
    for (let bit = 0; bit < COUNTER_BITS; bit += 1)
      ctx.drive(`q${bit}`, ((count >> bit) & 1) === 1);
  };
  return {
    update(ctx, cause) {
      if (ctx.inputs.mr) {
        if (count !== 0 || cause.type === 'power' || rising(ctx, 'mr')) {
          count = 0;
          driveAll(ctx);
        }
        return;
      }
      if (cause.type === 'power') {
        driveAll(ctx);
        return;
      }
      if (cause.type !== 'inputs' || !falling(ctx, 'clk')) return;
      const next = (count + 1) % (1 << COUNTER_BITS);
      // Ripple: bit n toggles one stage delay after bit n − 1 falls.
      for (let bit = 0; bit < COUNTER_BITS; bit += 1) {
        const before = (count >> bit) & 1;
        const after = (next >> bit) & 1;
        if (before === after) break;
        ctx.drive(`q${bit}`, after === 1, bit * (ctx.params.stageDelay ?? 0));
      }
      count = next;
    },
    report: () => ({ count }),
  };
}

/**
 * The 555's control logic: the threshold comparator resets the flip-flop,
 * the trigger comparator sets it (and wins when both are active), and a low
 * Reset Pin forces the output low. The output follows the flip-flop and the
 * discharge transistor is on while the output is low.
 */
function timer555(): LogicModel {
  let q = false;
  return {
    update(ctx) {
      if (!(ctx.inputs.reset ?? true)) q = false;
      else if (ctx.inputs.trigger) q = true;
      else if (ctx.inputs.threshold) q = false;
      ctx.drive('out', q);
      // Open drain: 'low' turns the discharge transistor on.
      ctx.drive('discharge', q);
    },
    report: () => ({ output: q }),
  };
}

/**
 * A hobby servo: measures each high pulse on its signal Pin and turns the arm
 * to the matching angle (minPulse → 0°, maxPulse → range) at a limited slew
 * rate. Pulses outside the accepted window are ignored, and with no pulses
 * the arm holds its last position.
 */
function servo(params: Readonly<Record<string, number>>): LogicModel {
  const minPulse = params.minPulse ?? 1e-3;
  const maxPulse = params.maxPulse ?? 2e-3;
  const range = params.range ?? 180;
  const slew = params.slewRate ?? 600;
  let riseAt: number | null = null;
  let from = params.startAngle ?? 0;
  let target = from;
  let since = 0;
  let pulse = 0;
  const angleAt = (time: number) => {
    const travel = Math.max(0, time - since) * slew;
    const gap = target - from;
    return Math.abs(gap) <= travel ? target : from + Math.sign(gap) * travel;
  };
  return {
    update(ctx, cause) {
      if (cause.type !== 'inputs') return;
      if (rising(ctx, 'signal')) riseAt = ctx.time;
      else if (falling(ctx, 'signal') && riseAt !== null) {
        const width = ctx.time - riseAt;
        riseAt = null;
        if (width < minPulse * 0.5 || width > maxPulse * 1.25) return;
        pulse = width;
        const angle = Math.min(
          range,
          Math.max(0, ((width - minPulse) / (maxPulse - minPulse)) * range),
        );
        if (Math.abs(angle - target) < 1e-9) return;
        from = angleAt(ctx.time);
        since = ctx.time;
        target = angle;
      }
    },
    report: (time) => ({ angle: angleAt(time), target, pulse }),
  };
}

/**
 * A digital Hall-effect switch: its output goes high when the magnet is
 * within `operate` mm and low again beyond `release` mm (hysteresis).
 */
function hallSensor(params: Readonly<Record<string, number>>): LogicModel {
  const operate = params.operate ?? 10;
  const release = params.release ?? 15;
  let on = false;
  return {
    update(ctx) {
      const distance = Number(ctx.stimuli.magnetDistance ?? Infinity);
      if (!on && distance <= operate) on = true;
      else if (on && distance > release) on = false;
      ctx.drive('out', on);
    },
    report: () => ({ detected: on }),
  };
}

export const SPEED_OF_SOUND = 343;

/**
 * An HC-SR04-style ultrasonic sensor: a trigger pulse of at least 10 µs
 * starts a measurement; after the ultrasonic burst the echo Pin goes high for
 * the sound's round trip, 2 · distance / 343 m/s. Out of range, the echo
 * times out at `timeout` s. Triggers during a measurement are ignored.
 */
function ultrasonic(params: Readonly<Record<string, number>>): LogicModel {
  const minTrigger = params.minTrigger ?? 10e-6;
  const burst = params.burst ?? 200e-6;
  const maxRange = params.maxRange ?? 4;
  const timeout = params.timeout ?? 38e-3;
  let triggeredAt: number | null = null;
  let busy = false;
  let width = 0;
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        ctx.drive('echo', false);
        return;
      }
      if (cause.type === 'inputs') {
        if (rising(ctx, 'trigger')) triggeredAt = ctx.time;
        else if (falling(ctx, 'trigger') && triggeredAt !== null) {
          const long = ctx.time - triggeredAt >= minTrigger * 0.999;
          triggeredAt = null;
          if (long && !busy) {
            busy = true;
            ctx.wake(ctx.time + burst, 'echoStart');
          }
        }
        return;
      }
      if (cause.type !== 'wake') return;
      if (cause.tag === 'echoStart') {
        // Distance Stimulus in centimetres.
        const metres = Number(ctx.stimuli.distance ?? 100) / 100;
        width = metres > maxRange ? timeout : (2 * metres) / SPEED_OF_SOUND;
        ctx.drive('echo', true);
        ctx.wake(ctx.time + width, 'echoEnd');
      } else if (cause.tag === 'echoEnd') {
        ctx.drive('echo', false);
        busy = false;
      }
    },
    report: () => ({ echoWidth: width }),
  };
}

/**
 * Two channels of an L293D-style push-pull driver (#74) sharing an enable:
 * while `en` is high each output follows its input; while it is low both
 * outputs float, so a motor across them coasts.
 */
/**
 * Periods a crystal oscillator takes to build up before its output swings
 * (#274): real ones take thousands; a hundred keeps short Runs useful.
 */
export const CRYSTAL_START_PERIODS = 100;

/**
 * The fastest square wave simulated edge by edge (Hz). A 16 MHz crystal's
 * edges would take the solver millions of steps a second, so above this the
 * oscillation is implied (ADR-0100): it reports its frequency, and the
 * output holds high.
 */
export const MAX_SIMULATED_EDGE_HZ = 200e3;

/**
 * A square wave at `hz` on output `y` while powered (#274, ADR-0100), starting
 * after `startPeriods` periods: a Pierce oscillator's inverter or a crystal
 * oscillator module. With `implied` (a module clocking a chip, which reads its
 * clock from the wiring, or any wave faster than `MAX_SIMULATED_EDGE_HZ`) the
 * output stays high and makes no edges.
 */
function squareWave(hz: number, startPeriods: number, impliedByWiring: boolean): LogicModel {
  const implied = impliedByWiring || hz > MAX_SIMULATED_EDGE_HZ;
  let generation = 0;
  let high = false;
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        generation += 1;
        high = true;
        if (implied || !(hz > 0)) {
          ctx.drive('y', true);
          return;
        }
        ctx.drive('y', high);
        ctx.wake(ctx.time + startPeriods / hz, `osc:${generation}`);
        return;
      }
      if (cause.type !== 'wake' || cause.tag !== `osc:${generation}`) return;
      high = !high;
      ctx.drive('y', high);
      ctx.wake(ctx.time + 0.5 / hz, `osc:${generation}`);
    },
    report: () => ({ frequency: hz, oscillating: hz > 0, ...(implied && { implied: true }) }),
  };
}

/**
 * An inverter (ADR-0014). In a Pierce oscillator (a crystal across it, with
 * its feedback resistor and load capacitors; `crystalHz` from the netlist,
 * #274) it oscillates at the crystal's frequency instead of following its input.
 */
function inverter(params: Readonly<Record<string, number>>): LogicModel {
  const hz = params.crystalHz ?? 0;
  return hz > 0 ? squareWave(hz, CRYSTAL_START_PERIODS, false) : gate((a) => !a)();
}

function halfBridgePair(): LogicModel {
  let enabled = false;
  return {
    update(ctx) {
      enabled = ctx.inputs.en ?? false;
      for (const [input, output] of [
        ['a1', 'y1'],
        ['a2', 'y2'],
      ] as const) {
        if (enabled) ctx.drive(output, ctx.inputs[input] ?? false);
        else ctx.release(output);
      }
    },
    report: () => ({ enabled }),
  };
}

/** Quietest and highest tones a buzzer reports (Hz): outside these, people hear nothing useful. */
export const BUZZER_MIN_HZ = 20;
export const BUZZER_MAX_HZ = 20_000;

/**
 * A buzzer (#76). Its block is powered by the voltage across it. An active
 * buzzer (`tone` > 0) has its own oscillator: it sounds at `tone` Hz whenever
 * it is powered. A passive buzzer (`tone` = 0) only makes the sound it is
 * driven with: its frequency is measured from the time between power-on edges,
 * and it falls silent two periods after the last edge (steady DC only clicks).
 */
function buzzer(params: Readonly<Record<string, number>>): LogicModel {
  const tone = params.tone ?? 0;
  let lastOn: number | null = null;
  let period = 0;
  return {
    update(ctx, cause) {
      if (cause.type !== 'power') return;
      if (lastOn !== null) period = ctx.time - lastOn;
      lastOn = ctx.time;
    },
    report(time) {
      const wave = params.wave ?? 0;
      if (tone > 0) return { tone, wave, driven: false };
      const frequency =
        lastOn !== null && period > 0 && time - lastOn <= 2 * period ? 1 / period : 0;
      const heard = frequency >= BUZZER_MIN_HZ && frequency <= BUZZER_MAX_HZ ? frequency : 0;
      // Driven: it sounds while the drive keeps coming, though it is only powered half the time.
      return { tone: heard, wave, driven: heard > 0 };
    },
  };
}

const MODELS: Readonly<
  Record<
    DigitalLogic,
    (
      params: Readonly<Record<string, number>>,
      element: DigitalBlockElement | undefined,
      env: LogicEnvironment,
    ) => LogicModel
  >
> = {
  and: gate((a, b) => a && b),
  or: gate((a, b) => a || b),
  nand: gate((a, b) => !(a && b)),
  nor: gate((a, b) => !(a || b)),
  xor: gate((a, b) => a !== b),
  not: inverter,
  dFlipFlop,
  jkFlipFlop,
  binaryCounter,
  timer555,
  servo,
  hallSensor,
  ultrasonic,
  microcontroller: (params, element, env) =>
    microcontroller(params, element?.program ?? '', element?.board, element, env.bus),
  halfBridgePair,
  buzzer,
  soundModule,
  i2cDevice: (params, element, env) => i2cDevice(params, element, env.bus),
  dht: (params, element, env) => dhtSensor(params, element, env.bus),
  // #277: the MCP3008, MCP4131 and 23LC1024 are SPI device kinds of their own.
  spiDevice: (params, element, env) =>
    isDataSpiKind(params.device)
      ? dataSpiDevice(params, element, env.bus)
      : // #287: the VS1053 decoder is an SPI device kind of its own.
        isAudioSpiKind(params.device)
        ? vs1053Device(params, element, env.bus)
        : spiDevice(params, element, env.bus),
  hd44780: (params, element) => hd44780(params, element),
  tm1637: (params, element, env) => tm1637(params, element, env.bus),
  ledChain: (params, element, env) => ledChain(params, element, env.bus),
  // #270 RS-485, CAN and I2S buses
  rs485Transceiver: (params, element, env) => rs485Transceiver(params, element, env.bus),
  bh1750: (params, element, env) => bh1750Sensor(params, element, env.bus),
  tcs34725: (params, element, env) => tcs34725Sensor(params, element, env.bus),
  tcs3200: () => tcs3200Sensor(),
  apds9960: (params, element, env) => apds9960Sensor(params, element, env.bus),
  timerSwitch,
  pirSwitch,
  dimmer,
  irReceiver: (params, element, env) => irReceiver(params, element, env.bus),
  irRemote: (params, element, env) => irRemote(params, element, env.bus),
  irLed: (_params, element, env) => irLed(element, env.bus),
  rotaryEncoder,
  hx711: (params, element, env) => hx711(params, element, env.bus),
  flowSensor,
  radarMotion,
  stepper: stepperRotor,
  stepDriver,
  motorBridge,
  pwmDriver: (params, element, env) => pwmDriver(params, element, env.bus),
  hallEncoder,
  continuousServo,
  shiftRegister595,
  shiftRegister165,
  analogMux,
  sdCard: (params, element, env) => sdCard(params, element, env.bus),
  // Time, location and ID (#241).
  ds1307: (params, element, env) => ds1307Clock(params, element, env.bus),
  ds3231: (params, element, env) => ds3231Clock(params, element, env.bus),
  gpsModule: (params, element, env) => gpsModule(params, element, env.bus),
  rc522: (params, element, env) => rc522Reader(params, element, env.bus),
  nrf24: (_params, element, env) => nrf24Radio(element, env.bus),
  hc05: (params, element, env) => hc05Module(params, element, env.bus),
  dfplayer: (params, element, env) => dfplayer(params, element, env.bus),
  ds18b20: (params, element, env) => ds18b20Sensor(params, element, env.bus),
  max6675: (params, element, env) => max6675Sensor(params, element, env.bus),
  gasHeater,
  // #284 displays and meters
  vfdTube: (_params, element) => vfdTube(element),
  panelMeter: (params, element) => panelMeter(params, element),
  // #279: the USB-serial adapter.
  usbSerialAdapter: () => usbSerialAdapter(),
  // #277 data converters.
  adc0804,
  dac0808,
  // #285 wireless modules
  ask433Tx: (params, element, env) => ask433Transmitter(params, element, env.bus),
  ask433Rx: (params, element, env) => ask433Receiver(params, element, env.bus),
  hc06: (params, element, env) => hc06Module(params, element, env.bus),
  hm10: (params, element, env) => hm10Module(params, element, env.bus),
  lora: (params, element, env) => loraRadio(params, element, env.bus),
  // #280 Shields
  shieldLatch,
  // #282 light, motion and distance sensors.
  tsl2561: (params, element, env) => tsl2561Sensor(params, element, env.bus),
  veml7700: (params, element, env) => veml7700Sensor(params, element, env.bus),
  as7341: (params, element, env) => as7341Sensor(params, element, env.bus),
  mpu9250: (params, element, env) => mpu9250Sensor(params, element, env.bus),
  bno055: (params, element, env) => bno055Sensor(params, element, env.bus),
  paj7620: (params, element, env) => paj7620Sensor(params, element, env.bus),
  tfLuna: (params, element, env) => tfLunaSensor(params, element, env.bus),
  ina226: (params, element, env) => ina226Sensor(params, element, env.bus),
  slotEncoder,
  // #287 audio modules
  isd1820,
  i2sAmplifier: (_params, element, env) => i2sAmplifier(element, env.bus),
  // #281 body, temperature and air sensors
  pulseSensor: () => pulseSensor(),
  ecgMonitor: () => ecgMonitor(),
  mlx90614: (params, element, env) => mlx90614Sensor(params, element, env.bus),
  amg8833: (params, element, env) => amg8833Sensor(params, element, env.bus),
  max31865: (params, element, env) => max31865Sensor(params, element, env.bus),
  pms5003: (params, element, env) => pms5003Sensor(params, element, env.bus),
  dustSensor: () => dustSensor(),
  mhz19: (params, element, env) => mhz19Sensor(params, element, env.bus),
  scd40: (params, element, env) => scd40Sensor(params, element, env.bus),
  // #283 liquid, weather, sound and other sensors
  liquidProbe: (params) => liquidProbe(params),
  reedPulser: (params) => reedPulser(params),
  analogMic: (params, element) => analogMic(params, element),
  inmp441: (params, element, env) => inmp441(params, element, env.bus),
  fingerprintReader: (params, element, env) => fingerprintReader(params, element, env.bus),
  geigerTube: (params, element) => geigerTube(params, element),
  ov7670: (params, element, env) => ov7670(params, element, env.bus),
  // #286 wired and network comms
  mcp2515: (params, element, env) => mcp2515Chip(params, element, env.bus),
  w5500: (params, element, env) => w5500Chip(params, element, env.bus),
  sim800l: (params, element, env) => sim800lModem(params, element, env.bus),
  pn532: (params, element, env) => pn532Chip(params, element, env.bus),
  rdm6300: (params, element, env) => rdm6300Reader(params, element, env.bus),
  tea5767: (params, element, env) => tea5767Chip(params, element, env.bus),
  decadeCounter,
  rippleCounter,
  decadeDisplayCounter,
  bcdDecoder,
  decoder3to8,
  presetCounter,
  mux2,
  busTransceiver,
  octalLatch,
  adder4,
  magnitudeComparator,
  flasher: (params) => flasher(params),
  laserEmitter: (_params, element, env) => laserEmitter(element, env.bus),
  laserReceiver: (params, element, env) => laserReceiver(params, element, env.bus),
  clockOscillator: (params) =>
    squareWave(params.frequency ?? 0, params.startPeriods ?? 0, (params.implied ?? 0) > 0),
  thermalLimit,
  barGraph,
  toneDecoder,
  bridgeVco,
  phaseComparator,
  liIonCharger,
  usbSerial,
  rs232,
  esc,
  pcFan,
  motorSense,
};

export function createLogic(
  logic: DigitalLogic,
  params: Readonly<Record<string, number>>,
  element?: DigitalBlockElement,
  env: LogicEnvironment = { bus: null },
): LogicModel {
  return MODELS[logic](params, element, env);
}
