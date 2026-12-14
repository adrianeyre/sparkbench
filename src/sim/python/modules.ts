import { MICROPYTHON_MODULES } from '../../model/definitions/boards';
import type { StimulusValue } from '../../model/definitions/types';
import type { PinEdgeListener } from '../board-libraries';
import type { HostArg, McuHost } from '../mcu/machine';
import { displayModules, screenMethods, sizeProperties, spiBusPins } from './display-modules';
import { hx711Module, ina219Module, max30102Module } from './force-modules';
import { EXPANDER_PYTHON_MODULES, expanderModules } from './expander-modules';
import { gpiozeroDevices } from './gpiozero-devices';
import { gpiozeroRotaryEncoder, inputModules } from './input-modules';
import type { Runtime } from './interpreter';
import { irPrintErrorModule, irRxNecModule, irTxNecModule } from './ir-modules';
import { CLOCK_GPS_RFID_MODULES, clockGpsRfidModules, rtcClass } from './clock-gps-rfid-modules';
import { LIGHT_SENSOR_MODULES, lightSensorModules } from './light-sensor-modules';
import { ENVIRONMENT_SENSOR_MODULES, environmentSensorModules } from './environment-modules';
import { commsModules, PI_COMMS_PYTHON_MODULES } from './comms-modules';
import { PI_TEMPERATURE_MODULES, temperatureModules } from './temperature-modules';
// #285 wireless modules
import { WIRELESS_PYTHON_MODULES, wirelessModules } from './wireless-modules';
// #286 CAN, Modbus, Ethernet, NFC, RFID and FM radio
import { wiredCommsModules } from './wired-comms-modules';
// #282 light, motion and distance sensors.
import { PRECISION_SENSOR_MODULES, precisionSensorModules } from './precision-sensor-modules';
// #287 audio modules
import { audioModules, machineI2s } from './audio-modules';
// #281 body, temperature and air sensors
import { BODY_AIR_SENSOR_MODULES, bodyAirSensorModules } from './body-air-sensor-modules';
import { esp32Adc, esp32PwmDuty, isEsp32, touchPadClass } from './micropython-esp32';
import { networkModule, requestsModule } from './micropython-network';
import { neopixelModule } from './micropython-neopixel';
// #284 displays and meters
import { dotstarModule } from './dotstar-module';
import { spiClass } from './micropython-spi';
import { timerClass } from './micropython-timer';
import { motionSensorModules } from './motion-modules';
import { sdcardModules, sdOpenBuiltin } from './sdcard-modules';
import { drv2605Module, pca9685Module, servoModule } from './motor-modules';
import { piModules } from './pi-modules';
import { microbitModule } from './microbit-module';
import { cameraModule } from './camera-module';
// #283 liquid, weather, sound and other sensors
import { moreSensorModules } from './more-sensor-modules';
import { arity, asInt, asNumber, toBytes } from './operations';
import { veml6070Module } from './veml6070';
import { gpiozeroDigitalDevices, shiftModules } from './shift-modules';
import {
  PyError,
  raise,
  truthy,
  type Args,
  type Gen,
  type PyClass,
  type PyItems,
  type PyModule,
  type PyObject,
  type Value,
} from './values';
// #277 data converters and memory chips
import { dataConverterModules } from './data-converter-modules';

/**
 * The modules a board offers Python Programs (ADR-0061), written in
 * TypeScript on top of the board's host, as the C subset's Built-in libraries
 * are (ADR-0062):
 *
 * - MicroPython boards (Pico-, Pico W-, ESP32- and ESP32-S3-style): `machine`
 *   (Pin with `irq`, ADC, PWM, I2C, UART, SPI, Timer; TouchPad on the
 *   ESP32s), `time`, `micropython`, `dht`, `ssd1306`, `neopixel`, `veml6070`
 *   (#235) and the sensor, IR, input and motor drivers of #234, #237, #240,
 *   #242 and #243, plus `network` and `urequests` on the boards with Wi-Fi.
 *   The model lists them (`MICROPYTHON_MODULES`).
 * - Pi-style single-board computer (Python): `gpiozero` (LED, Button with
 *   `when_pressed` …, PWMOutputDevice, Motor, and the devices in
 *   `gpiozero-devices.ts`), `serial`, `time`, `smbus2`, `spidev`, `luma` and
 *   `RPLCD` (`pi-modules.ts`), `veml6070` and the sensor and motor drivers of
 *   #237, #240, #242 and #243 but `rotary_irq` (gpiozero's `RotaryEncoder`
 *   does its job), each I2C one on the board's own bus (`OwnBus`).
 *
 * Callbacks (`Pin.irq`, `Timer`, `micropython.schedule`, gpiozero's `when_*`)
 * run as interrupt handlers (#225, ADR-0087): the module watches the Pin's
 * edges through `watchPin` or the time through `at`, and asks the machine for
 * the handler with `Runtime.interrupt`.
 *
 * `I2C`, `dht` and `ssd1306` reach the Circuit's I2C devices, DHT sensors and
 * OLED screens through the board's Built-in libraries (`board-libraries.ts`,
 * ADR-0063), as C's `Wire`, `DHT` and `Adafruit_SSD1306` do. With nothing
 * there, they raise `OSError`, as on a real board with nothing wired up (see
 * docs/microcontroller-python-subset.md).
 */

/** The board's side of the Python modules: the C host plus PWM at any frequency and serial ports. */
export interface PythonHost extends McuHost {
  /** #279: one of the board's own Stimuli (the micro:bit's tilt, a camera's picture). */
  stimulus?(name: string): StimulusValue | undefined;
  /** Square wave on a Pin: high for `duty` (0–1) of each period; 0 and 1 are steady levels. */
  pwm?(pin: number, duty: number, frequency: number, time: number): void;
  /** Opens a serial port by name (`UART0`, `/dev/ttyACM0` …): its name on the board, or null. */
  uartOpen?(port: string, baud: number): string | null;
  uartWrite?(port: string, data: string, time: number): void;
  /** Bytes received and not yet read (one character per byte). */
  uartBuffer?(port: string): string;
  /** Removes and returns the first `count` received bytes. */
  uartTake?(port: string, count: number): string;
  /**
   * A Built-in library call (`TwoWire.begin`, `DHT.readTemperature`,
   * `Adafruit_SSD1306.display` …) on the library object `object`, as C makes it.
   */
  library?(name: string, object: number, args: readonly HostArg[], time: number): unknown;
  /** The 7-bit addresses that answer on the board's I2C bus. */
  i2cScan?(time: number): number[];
  /**
   * Calls `listener` at every edge of a Pin (by its number), with the new level
   * and the edge's exact simulated time (#225; a rotary encoder's quadrature,
   * #227). Returns a function that stops it.
   */
  watchPin?(pin: number, listener: PinEdgeListener): () => void;
  /** Calls `fn` at simulated time `time` (s). Returns a function that cancels it. */
  at?(time: number, fn: (time: number) => void): () => void;
  /**
   * One SPI transfer on the SPI bus (#221, ADR-0082): the byte read back for
   * each byte sent, or null when no device answers (MISO floats high).
   */
  spiTransfer?(bus: SpiBus, data: readonly number[], time: number): number[] | null;
  /** The Pin numbers a bus uses, [sck, mosi, miso] (-1 for none), for the screen drivers (#230). */
  spiPins?(bus: SpiBus, time: number): readonly number[];
  /** An addressable-LED line's data on a Pin, in the strip's byte order (GRB …; #221). */
  neopixelWrite?(pin: number, data: readonly number[], time: number, bpp?: number): void;
  /**
   * One SPI transaction (`spidev`, ADR-0082): `data` goes out on MOSI with chip
   * select `device` low; returns the bytes MISO gave back, one per byte sent.
   */
  spidevTransfer?(
    bus: number,
    device: number,
    data: readonly number[],
    settings: { readonly mode: number; readonly speedHz: number },
    time: number,
  ): readonly number[];
}

/** An SPI bus as a Program set it up (`machine.SPI`, `SoftSPI`). */
export interface SpiBus {
  /** The hardware bus number, or null for `SoftSPI`. */
  readonly id: number | null;
  readonly baudrate: number;
  readonly polarity: number;
  readonly phase: number;
  readonly bits: number;
  readonly firstbit: 'msb' | 'lsb';
  readonly sck?: number;
  readonly mosi?: number;
  readonly miso?: number;
}

/** What the modules need to know about the board. */
export interface PythonBoard {
  readonly adcBits: number;
  readonly ledBuiltin: number;
  /** Pin numbers a Program may use, and those with an ADC (or ADC channel numbers). */
  digital(pin: number): boolean;
  analog(pin: number): boolean;
  /** Pins that can trigger an interrupt (`Pin.irq`); every Pin when left out. */
  interrupt?(pin: number): boolean;
  /** The chip (`ESP32`, `RP2040` …): MicroPython differs a little between ports. */
  readonly chip?: string;
  /** The Logic voltage (V), for ADC readings in volts. Default 3.3. */
  readonly logicVoltage?: number;
  /** Pins with no output driver (GPIO 34–39 on the ESP32). */
  inputOnly?(pin: number): boolean;
  /** Pins with a capacitive touch sensor (`machine.TouchPad`). */
  touch?(pin: number): boolean;
  /** Names `Pin()` takes on this board (#279: `'C13'` on an STM32, `'A0_D0'` on a SAMD21). */
  readonly pinNames?: Readonly<Record<string, number>>;
}

/** Module names each kind of board offers. */
export { MICROPYTHON_MODULES };
export const PI_MODULES = [
  'gpiozero',
  'serial',
  'time',
  // pi-modules.ts (#227)
  'smbus2',
  'smbus',
  'spidev',
  'luma.core.interface.serial',
  'luma.core.render',
  'luma.oled.device',
  'luma.lcd.device',
  'RPLCD.i2c',
  'veml6070',
  ...LIGHT_SENSOR_MODULES,
  ...ENVIRONMENT_SENSOR_MODULES,
  // #282 light, motion and distance sensors.
  ...PRECISION_SENSOR_MODULES,
  'mpr121',
  'hx711',
  'ina219',
  'max30102',
  'pca9685',
  'servo',
  ...EXPANDER_PYTHON_MODULES,
  // The motion and position sensor drivers (#239).
  'mpu6050',
  'adxl345',
  'qmc5883l',
  'vl53l0x',
  ...CLOCK_GPS_RFID_MODULES,
  // #238 and #245: w1thermsensor and pyrf24.
  ...PI_TEMPERATURE_MODULES,
  ...PI_COMMS_PYTHON_MODULES,
  // #285 wireless modules
  ...WIRELESS_PYTHON_MODULES,
  // #281 body, temperature and air sensors
  ...BODY_AIR_SENSOR_MODULES,
  // #283: the fingerprint reader's driver (on `serial`).
  'adafruit_fingerprint',
  'adafruit_drv2605',
] as const;

/**
 * Whether a driver given `bus` uses the board's own I2C bus. On a board with
 * no `machine.I2C` (the Pi-style board, whose bus is GPIO2/GPIO3), a driver
 * given no bus (or None) starts the board's own and uses it, as `veml6070`
 * does; elsewhere it needs the bus it is given.
 */
export type OwnBus = (bus: Value | undefined) => boolean;

function ownBusOf(host: PythonHost, rt: Runtime, hasOwn: boolean): OwnBus {
  return (bus) => {
    if (!hasOwn || (bus !== undefined && bus !== null)) return false;
    host.library?.('TwoWire.begin', 0, [], rt.now());
    return true;
  };
}

export type Method = (self: PyObject, a: Args) => Value | Gen<Value>;
export type Property = {
  get: (self: PyObject) => Value | Gen<Value>;
  set?: (self: PyObject, value: Value) => Value | Gen<Value>;
};

export function defineClass(
  name: string,
  construct: (a: Args, cls: PyClass) => Value | Gen<Value>,
  methods: Record<string, Method>,
  options: {
    attrs?: Record<string, Value>;
    properties?: Record<string, Property>;
    callable?: Method;
    items?: PyItems;
    repr?: (self: PyObject) => string;
  } = {},
): PyClass {
  const cls: PyClass = {
    kind: 'class',
    name,
    attrs: new Map(Object.entries(options.attrs ?? {})),
    construct: (a) => construct(a, cls),
    methods: new Map(Object.entries(methods)),
    ...(options.properties && { properties: new Map(Object.entries(options.properties)) }),
    ...(options.callable && { callable: options.callable }),
    ...(options.items && { items: options.items }),
    ...(options.repr && { repr: options.repr }),
  };
  return cls;
}

export const module = (name: string, attrs: Record<string, Value>): PyModule => ({
  kind: 'module',
  name,
  attrs: new Map(Object.entries(attrs)),
});

export const fn = (name: string, call: (a: Args) => Value | Gen<Value>): Value => ({
  kind: 'builtin',
  name,
  call,
});

export const object = (cls: PyClass, state: Record<string, unknown>): PyObject => ({
  kind: 'object',
  cls,
  state,
});

/** An argument by position or keyword, or undefined. */
export function arg(a: Args, index: number, name: string): Value | undefined {
  return a.args[index] ?? a.keywords.get(name);
}

/** OSError(errno, name), as MicroPython raises it: `e.args[0]` is the errno. */
export const osError = (errno: number, message: string): never => {
  throw new PyError({
    kind: 'exception',
    type: 'OSError',
    args: [BigInt(errno), message],
    report: { code: 'pyOS', data: { errno } },
  });
};

export function bytesOf(v: Value, name: string): string {
  if (typeof v === 'string')
    return raise('TypeError', `${name} needs bytes, not str`, 'pyType', { operation: name });
  return toBytes(v, name);
}

export function createModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  names: readonly string[],
): ReadonlyMap<string, () => PyModule> {
  /** Library objects (sensors, screens) are numbered as C numbers its declarations. */
  const objects = { next: 1 };
  const ownBus = ownBusOf(host, rt, !names.includes('machine'));
  const all: Record<string, () => PyModule> = {
    time: () => timeModule(rt),
    math: () => mathModule(),
    machine: () => {
      // #287: machine.I2S is with the audio modules' drivers.
      const m = machineModule(host, board, rt);
      return { ...m, attrs: new Map([...m.attrs, ['I2S', machineI2s(host, board, rt, objects)]]) };
    },
    micropython: () => micropythonModule(rt),
    dht: () => dhtModule(host, board, rt, objects),
    ssd1306: () => ssd1306Module(host, board, rt, objects),
    veml6070: () => veml6070Module(host, rt, objects),
    pca9685: () => pca9685Module(host, rt, objects, ownBus),
    servo: () => servoModule(host, rt, objects, ownBus),
    adafruit_drv2605: () => drv2605Module(host, rt, objects, ownBus),
    gpiozero: () => {
      // gpiozero's RotaryEncoder is with the input parts' modules (#242).
      const m = gpiozeroModule(host, board, rt);
      const encoder = gpiozeroRotaryEncoder(host, board, rt);
      // And its plain digital devices, for bit-banged shift registers (#245).
      const digital = Object.entries(gpiozeroDigitalDevices(host, board, rt));
      return { ...m, attrs: new Map([...m.attrs, ['RotaryEncoder', encoder], ...digital]) };
    },
    serial: () => serialModule(host, rt),
    ...lightSensorModules(host, rt, ownBus),
    // The weather and air sensor drivers (#238).
    ...environmentSensorModules(host, rt, ownBus),
    // The #245 expanders, ADC and DAC.
    ...expanderModules(host, rt, ownBus),
    // #282 light, motion and distance sensors.
    ...precisionSensorModules(host, rt, ownBus),
    // micropython_ir (#234): NEC receiving and sending.
    'ir_rx.nec': () => irRxNecModule(host, board, rt),
    'ir_rx.print_error': () => irPrintErrorModule(rt),
    'ir_tx.nec': () => irTxNecModule(host, board, rt),
    ...inputModules(host, board, rt, ownBus),
    hx711: () => hx711Module(host, board, rt, objects),
    ...shiftModules(host, board, rt),
    ina219: () => ina219Module(host, rt, objects, ownBus),
    max30102: () => max30102Module(host, rt, objects, ownBus),
    ...motionSensorModules(host, rt, ownBus),
    // #238: 1-Wire temperature probes and the thermocouple amplifier.
    ...temperatureModules(host, board, rt, objects),
    ...displayModules(host, board, rt, objects),
    // #277 data converters.
    ...dataConverterModules(host, board, rt, objects),
    // #287 audio modules
    ...audioModules(host, board, rt, objects),
    neopixel: () => neopixelModule(host, board, rt),
    // #284: APA102 LEDs on a machine.SPI bus.
    micropython_dotstar: () => dotstarModule(host, rt),
    network: () => networkModule(host, board, rt),
    urequests: () => requestsModule('urequests', host, board, rt, objects),
    requests: () => requestsModule('requests', host, board, rt, objects),
    ...piModules(host, rt, objects),
    // The SD card driver and the filesystem calls (#248).
    ...sdcardModules(host, board, rt, objects),
    // #241: the clocks, micropyGPS and the RFID reader.
    ...clockGpsRfidModules(host, board, rt, ownBus, !names.includes('machine')),
    // The radio and sound modules' drivers (#245, #247).
    ...commsModules(host, board, rt, objects),
    // #285 wireless modules
    ...wirelessModules(host, board, rt, objects, !names.includes('machine')),
    // #286 CAN, Modbus, Ethernet, NFC, RFID and FM radio
    ...wiredCommsModules(host, board, rt, objects),
    // #279: the micro:bit-style board's `microbit`, and the ESP32-CAM-style board's `camera`.
    microbit: () => microbitModule(host, board, rt),
    camera: () => cameraModule(host),
    // #281 body, temperature and air sensors
    ...bodyAirSensorModules(host, board, rt, objects, ownBus),
    // #283: adafruit_fingerprint and ov7670.
    ...moreSensorModules(host, board, rt, objects),
  };
  return new Map(names.flatMap((n) => (all[n] ? [[n, all[n]] as const] : [])));
}

/** Builtins a board adds to Python's: `open`, where the board has `os` for the SD card (#248). */
export function createBuiltins(
  host: PythonHost,
  rt: Runtime,
  names: readonly string[],
): ReadonlyMap<string, Value> {
  return new Map(names.includes('os') ? [['open', sdOpenBuiltin(host, rt)]] : []);
}

// ---- math ------------------------------------------------------------------

/** The everyday part of `math` (#253): a dial's needle needs sin and cos. */
function mathModule(): PyModule {
  const one = (name: string, f: (x: number) => number) =>
    fn(name, (a) => f(asNumber(arity(name, a, 1)[0]!, name)));
  const whole = (name: string, f: (x: number) => number) =>
    fn(name, (a) => {
      const x = f(asNumber(arity(name, a, 1)[0]!, name));
      if (!Number.isFinite(x))
        return raise('ValueError', 'cannot convert to integer', 'pyValue', { name });
      return BigInt(x);
    });
  return module('math', {
    pi: Math.PI,
    e: Math.E,
    sin: one('sin', Math.sin),
    cos: one('cos', Math.cos),
    tan: one('tan', Math.tan),
    atan: one('atan', Math.atan),
    atan2: fn('atan2', (a) => {
      const [y, x] = arity('atan2', a, 2);
      return Math.atan2(asNumber(y!, 'atan2'), asNumber(x!, 'atan2'));
    }),
    sqrt: one('sqrt', (x) => {
      if (x < 0) raise('ValueError', 'math domain error', 'pyValue', { name: 'sqrt' });
      return Math.sqrt(x);
    }),
    fabs: one('fabs', Math.abs),
    radians: one('radians', (x) => (x * Math.PI) / 180),
    degrees: one('degrees', (x) => (x * 180) / Math.PI),
    floor: whole('floor', Math.floor),
    ceil: whole('ceil', Math.ceil),
  });
}

// ---- time ------------------------------------------------------------------

function timeModule(rt: Runtime): PyModule {
  const seconds = (a: Args, name: string, scale: number) =>
    asNumber(arity(name, a, 1)[0]!, name) / scale;
  const ms = () => BigInt(Math.floor(rt.now() * 1e3));
  return module('time', {
    sleep: fn('sleep', (a) => sleepFor(rt, seconds(a, 'sleep', 1))),
    sleep_ms: fn('sleep_ms', (a) => sleepFor(rt, seconds(a, 'sleep_ms', 1e3))),
    sleep_us: fn('sleep_us', (a) => sleepFor(rt, seconds(a, 'sleep_us', 1e6))),
    ticks_ms: fn('ticks_ms', () => ms()),
    ticks_us: fn('ticks_us', () => BigInt(Math.floor(rt.now() * 1e6))),
    ticks_diff: fn('ticks_diff', (a) => {
      const [x, y] = arity('ticks_diff', a, 2);
      return asInt(x!, 'ticks_diff') - asInt(y!, 'ticks_diff');
    }),
    ticks_add: fn('ticks_add', (a) => {
      const [x, y] = arity('ticks_add', a, 2);
      return asInt(x!, 'ticks_add') + asInt(y!, 'ticks_add');
    }),
    time: fn('time', () => rt.now()),
    monotonic: fn('monotonic', () => rt.now()),
    perf_counter: fn('perf_counter', () => rt.now()),
  });
}

function* sleepFor(rt: Runtime, seconds: number): Gen<Value> {
  yield* rt.sleep(seconds);
  return null;
}

// ---- machine (MicroPython) -----------------------------------------------------

/** A Pin number from an int, a `Pin` object or a name such as `'LED'` or `'GP15'`. */
export function pinNumber(v: Value | undefined, board: PythonBoard, name: string): number {
  if (v !== null && typeof v === 'object' && v.kind === 'object' && typeof v.state.pin === 'number')
    return v.state.pin;
  if (typeof v === 'string') {
    if (v === 'LED') return board.ledBuiltin;
    const named = board.pinNames?.[v];
    if (named !== undefined) return named;
    const m = /^(?:GP|GPIO|BCM)(\d+)$/.exec(v);
    if (m) return Number(m[1]);
    return raise('ValueError', `invalid pin ${v}`, 'pin', { pin: v, function: name });
  }
  if (typeof v === 'bigint') return Number(v);
  return raise('TypeError', `${name} needs a pin number`, 'pyType', { operation: name });
}

export function checkPin(pin: number, board: PythonBoard, name: string): number {
  if (!board.digital(pin))
    raise('ValueError', `invalid pin ${pin}`, 'pin', { pin, function: name });
  return pin;
}

/**
 * The arguments gpiozero passes a callback: the device, if the function needs
 * exactly one argument, else none (as gpiozero's own wrapper decides).
 */
export function callbackArgs(fn: Value, device: Value): Value[] {
  if (fn === null || typeof fn !== 'object' || fn.kind !== 'function') return [];
  const required = fn.def.params.length - fn.defaults.length;
  return required === 1 ? [device] : [];
}

/** A callable, or None; anything else is a TypeError. */
export function callback(v: Value | undefined, name: string): Value {
  if (v === undefined || v === null) return null;
  const callable =
    typeof v === 'object' &&
    (v.kind === 'function' ||
      v.kind === 'builtin' ||
      v.kind === 'bound' ||
      v.kind === 'class' ||
      (v.kind === 'object' && v.cls.callable !== undefined));
  if (!callable) raise('TypeError', `${name} needs a function`, 'pyType', { operation: name });
  return v;
}

/** A ValueError for an output on an input-only Pin (GPIO 34–39 on the ESP32; #226). */
export function checkOutput(pin: number, board: PythonBoard, name: string): number {
  if (board.inputOnly?.(pin))
    raise('ValueError', `GPIO ${pin} is input-only`, 'pyInputOnly', { pin, function: name });
  return pin;
}

function machineModule(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const esp32 = isEsp32(board);
  const IN = 0n;
  const OUT = 1n;
  const PULL_UP = 1n;
  const PULL_DOWN = 2n;
  // The RP2040 port's values, OR-able (#225).
  const IRQ_FALLING = 4n;
  const IRQ_RISING = 8n;
  /** Each Pin's IRQ (#225): stops watching its edges. One per Pin, as on the chip. */
  const irqs = new Map<number, () => void>();
  /** Each Pin's output latch, shared by every `Pin` object on it. */
  const latch = new Map<number, boolean>();
  /** Pins set as outputs: reading one gives its latch, as the pad follows it. */
  const outputs = new Set<number>();
  const write = (pin: number, high: boolean) => {
    latch.set(pin, high);
    host.digitalWrite(pin, high, rt.now());
  };
  const configure = (pin: number, mode: Value | undefined, pull: Value | undefined) => {
    if (mode === undefined || mode === null) return;
    if (mode === OUT) {
      checkOutput(pin, board, 'Pin');
      outputs.add(pin);
      host.pinMode(pin, 'output', rt.now());
    } else if (mode === IN) {
      outputs.delete(pin);
      host.pinMode(pin, pull === PULL_UP ? 'inputPullup' : 'input', rt.now());
    } else raise('ValueError', 'invalid pin mode', 'pyValue', { name: 'Pin' });
  };
  function* read(pin: number): Gen<Value> {
    if (outputs.has(pin)) return latch.get(pin) ? 1n : 0n;
    yield* rt.settle();
    return host.digitalRead(pin, rt.now()) ? 1n : 0n;
  }
  const value = (self: PyObject, a: Args): Value | Gen<Value> => {
    const pin = self.state.pin as number;
    const v = a.args[0];
    if (v === undefined) return read(pin);
    write(pin, truthy(v));
    return null;
  };
  const Pin = defineClass(
    'Pin',
    (a, cls) => {
      const pin = checkPin(pinNumber(arg(a, 0, 'id'), board, 'Pin'), board, 'Pin');
      configure(pin, arg(a, 1, 'mode'), arg(a, 2, 'pull'));
      const initial = a.keywords.get('value');
      if (initial !== undefined && initial !== null) write(pin, truthy(initial));
      return object(cls, { pin });
    },
    {
      value,
      on: (self) => (write(self.state.pin as number, true), null),
      off: (self) => (write(self.state.pin as number, false), null),
      high: (self) => (write(self.state.pin as number, true), null),
      low: (self) => (write(self.state.pin as number, false), null),
      toggle: (self) => {
        const pin = self.state.pin as number;
        write(pin, !(latch.get(pin) ?? false));
        return null;
      },
      init: (self, a) => (
        configure(self.state.pin as number, arg(a, 0, 'mode'), arg(a, 1, 'pull')),
        null
      ),
      irq: (self, a) => {
        // irq(handler=None, trigger=IRQ_FALLING | IRQ_RISING): handler(pin) at each edge.
        const pin = self.state.pin as number;
        const handler = callback(arg(a, 0, 'handler'), 'irq');
        const trigger = asInt(arg(a, 1, 'trigger') ?? IRQ_FALLING | IRQ_RISING, 'irq');
        const source = `irq:${pin}`;
        irqs.get(pin)?.();
        irqs.delete(pin);
        rt.cancelInterrupt(source);
        if (handler === null) return null;
        if (board.interrupt && !board.interrupt(pin))
          raise('ValueError', `pin ${pin} has no IRQ`, 'pin', { pin, function: 'irq' });
        const stop = host.watchPin?.(pin, (high) => {
          if (trigger & (high ? IRQ_RISING : IRQ_FALLING)) rt.interrupt(source, handler, [self]);
        });
        if (stop) irqs.set(pin, stop);
        return null;
      },
    },
    { attrs: { IN, OUT, PULL_UP, PULL_DOWN, IRQ_FALLING, IRQ_RISING }, callable: value },
  );

  const ADC = defineClass(
    'ADC',
    (a, cls) => {
      const pin = pinNumber(arity('ADC', a, 1)[0], board, 'ADC');
      // A board with no ADC at all (the Pi-style board): point to an ADC chip.
      if (board.adcBits === 0) raise('ValueError', 'no analog inputs', 'noAnalogInputs', { pin });
      if (!board.analog(pin))
        raise('ValueError', `pin ${pin} has no ADC`, 'pin', { pin, function: 'ADC' });
      return object(cls, { pin });
    },
    {
      *read_u16(self): Gen<Value> {
        yield* rt.settle();
        const steps = 2 ** board.adcBits;
        const counts = host.analogRead(self.state.pin as number, rt.now());
        return BigInt(Math.round((counts * 65535) / (steps - 1)));
      },
    },
  );

  const applyPwm = (self: PyObject) =>
    host.pwm?.(
      self.state.pin as number,
      (self.state.duty as number) / 65535,
      self.state.freq as number,
      rt.now(),
    );
  const PWM = defineClass(
    'PWM',
    (a, cls) => {
      const pin = checkOutput(
        checkPin(pinNumber(arg(a, 0, 'dest'), board, 'PWM'), board, 'PWM'),
        board,
        'PWM',
      );
      const freq = a.keywords.get('freq');
      const dutyNs = a.keywords.get('duty_ns');
      const duty =
        dutyNs !== undefined && freq !== undefined
          ? BigInt(
              Math.round(
                Math.max(0, Math.min(1, (asNumber(dutyNs, 'PWM') * asNumber(freq, 'PWM')) / 1e9)) *
                  65535,
              ),
            )
          : a.keywords.get('duty_u16');
      // The ESP32's `duty=` is 0–1023 (#226).
      const duty10 = esp32 ? a.keywords.get('duty') : undefined;
      const self = object(cls, {
        pin,
        // MicroPython starts PWM at 5 kHz on the ESP32s, 1 kHz here on the Pico.
        freq: freq === undefined ? (esp32 ? 5000 : 1000) : asNumber(freq, 'PWM'),
        duty:
          duty !== undefined
            ? Number(asInt(duty, 'PWM'))
            : duty10 !== undefined
              ? Math.round((Number(asInt(duty10, 'PWM')) * 65535) / 1023)
              : 0,
      });
      if (duty !== undefined || duty10 !== undefined) applyPwm(self);
      return self;
    },
    {
      freq: (self, a) => {
        if (a.args[0] === undefined) return BigInt(Math.round(self.state.freq as number));
        const f = asNumber(a.args[0], 'freq');
        if (!(f > 0)) raise('ValueError', 'freq must be positive', 'pyValue', { name: 'freq' });
        self.state.freq = f;
        applyPwm(self);
        return null;
      },
      duty_u16: (self, a) => {
        if (a.args[0] === undefined) return BigInt(self.state.duty as number);
        self.state.duty = Math.max(0, Math.min(65535, Number(asInt(a.args[0], 'duty_u16'))));
        applyPwm(self);
        return null;
      },
      // MicroPython's duty_ns: the high time in nanoseconds (a servo or ESC pulse, #288).
      duty_ns: (self, a) => {
        const period = 1e9 / (self.state.freq as number);
        if (a.args[0] === undefined)
          return BigInt(Math.round(((self.state.duty as number) / 65535) * period));
        const ns = asNumber(a.args[0], 'duty_ns');
        self.state.duty = Math.round(Math.max(0, Math.min(1, ns / period)) * 65535);
        applyPwm(self);
        return null;
      },
      deinit: (self) => {
        self.state.duty = 0;
        applyPwm(self);
        return null;
      },
      ...(esp32 && { duty: esp32PwmDuty(applyPwm) }),
    },
  );

  // The board's `Wire` carries each transaction (ADR-0063). With no board host for it,
  // nothing answers (OSError EIO, as on a real board with nothing wired up).
  const noDevice = () => osError(5, 'EIO');
  const lib = (name: string, args: readonly (number | string)[] = []) =>
    host.library?.(name, 0, args, rt.now());
  /** Writes bytes to an address: OSError ENODEV if nothing answers, EIO if the bus fails. */
  const i2cWrite = (address: number, data: string) => {
    if (!host.library) return noDevice();
    lib('TwoWire.beginTransmission', [address]);
    for (const ch of data) lib('TwoWire.write', [ch.charCodeAt(0)]);
    const result = lib('TwoWire.endTransmission');
    if (result === 2) osError(19, 'ENODEV');
    if (result !== 0) noDevice();
    return null;
  };
  /** Reads `count` bytes from an address. */
  const i2cRead = (address: number, count: number): string => {
    if (!host.library) return noDevice();
    const got = Number(lib('TwoWire.requestFrom', [address, count]) ?? 0);
    if (got === 0 && count > 0) osError(19, 'ENODEV');
    let data = '';
    for (let i = 0; i < got; i++) data += String.fromCharCode(Number(lib('TwoWire.read')) & 0xff);
    return data;
  };
  const address = (v: Value | undefined, name: string) => Number(asInt(v ?? 0n, name)) & 0x7f;
  /**
   * A memory address as bytes, most significant first: `addrsize=16` sends two,
   * as an EEPROM such as the 24LC256 needs (#245); 8 (the default) sends one.
   */
  const memAddress = (mem: Value, a: Args, name: string) => {
    const at = Number(asInt(mem, name));
    const size = Number(asInt(a.keywords.get('addrsize') ?? 8n, name));
    if (size !== 8 && size !== 16)
      raise('ValueError', 'addrsize must be 8 or 16', 'pyValue', { name });
    const bytes = size === 16 ? [(at >> 8) & 0xff, at & 0xff] : [at & 0xff];
    return String.fromCharCode(...bytes);
  };
  const i2cClass = (name: string) =>
    defineClass(
      name,
      (a, cls) => {
        const sda = a.keywords.get('sda');
        const scl = a.keywords.get('scl');
        lib(
          'TwoWire.begin',
          sda !== undefined && scl !== undefined
            ? [pinNumber(sda, board, name), pinNumber(scl, board, name)]
            : [],
        );
        return object(cls, {});
      },
      {
        scan: () => ({
          kind: 'list',
          items: (host.i2cScan?.(rt.now()) ?? []).map((n) => BigInt(n)),
        }),
        writeto: (_self, a) => {
          const [to, buf] = arity('writeto', a, 2, 3);
          const data = bytesOf(buf!, 'writeto');
          i2cWrite(address(to, 'writeto'), data);
          return BigInt(data.length);
        },
        readfrom: (_self, a) => {
          const [from, n] = arity('readfrom', a, 2, 3);
          return {
            kind: 'bytes',
            data: i2cRead(address(from, 'readfrom'), Number(asInt(n!, 'readfrom'))),
          };
        },
        readfrom_into: (_self, a) => {
          const [from, buf] = arity('readfrom_into', a, 2, 3);
          if (buf === null || typeof buf !== 'object' || buf.kind !== 'list')
            return raise('TypeError', 'readfrom_into needs a list', 'pyType', {
              operation: 'readfrom_into',
            });
          const data = i2cRead(address(from, 'readfrom_into'), buf.items.length);
          for (let i = 0; i < data.length; i++) buf.items[i] = BigInt(data.charCodeAt(i));
          return null;
        },
        writeto_mem: (_self, a) => {
          const [to, mem, buf] = arity('writeto_mem', a, 3, 4);
          const register = memAddress(mem!, a, 'writeto_mem');
          i2cWrite(address(to, 'writeto_mem'), register + bytesOf(buf!, 'writeto_mem'));
          return null;
        },
        readfrom_mem: (_self, a) => {
          const [from, mem, n] = arity('readfrom_mem', a, 3, 4);
          const at = address(from, 'readfrom_mem');
          i2cWrite(at, memAddress(mem!, a, 'readfrom_mem'));
          return { kind: 'bytes', data: i2cRead(at, Number(asInt(n!, 'readfrom_mem'))) };
        },
      },
    );

  const UART = defineClass(
    'UART',
    (a, cls) => {
      const id = Number(asInt(arg(a, 0, 'id') ?? 0n, 'UART'));
      // `UART(0, 9600)` or `UART(0, baudrate=9600)`.
      const baud = Number(asInt(a.keywords.get('baudrate') ?? a.args[1] ?? 115200n, 'UART'));
      const port = host.uartOpen?.(`UART${id}`, baud) ?? null;
      if (port === null)
        raise('ValueError', `UART(${id}) doesn't exist`, 'pyValue', { name: 'UART' });
      return object(cls, { port, baud });
    },
    {
      init: (self, a) => {
        const baud = a.keywords.get('baudrate') ?? a.args[0];
        if (baud !== undefined) {
          self.state.baud = Number(asInt(baud, 'init'));
          host.uartOpen?.(self.state.port as string, self.state.baud as number);
        }
        return null;
      },
      write: (self, a) => {
        const v = arity('write', a, 1)[0]!;
        const data = typeof v === 'string' ? v : toBytes(v, 'write');
        host.uartWrite?.(self.state.port as string, data, rt.now());
        // #270: when the last byte has gone out, 10 bits each, for flush() and txdone().
        const sent = Math.max(Number(self.state.doneAt ?? 0), rt.now());
        self.state.doneAt = sent + (data.length * 10) / Number(self.state.baud);
        return BigInt(data.length);
      },
      /** Waits until every byte written has gone out (an RS-485 Program then drops DE). */
      *flush(self): Gen<Value> {
        const until = Number(self.state.doneAt ?? 0);
        if (until > rt.now()) yield* rt.waitUntil(until);
        return null;
      },
      txdone: (self) => rt.now() >= Number(self.state.doneAt ?? 0) - 1e-12,
      any: (self) => BigInt(host.uartBuffer?.(self.state.port as string).length ?? 0),
      read: (self, a) => {
        const port = self.state.port as string;
        const have = host.uartBuffer?.(port).length ?? 0;
        if (have === 0) return null;
        const n =
          a.args[0] === undefined || a.args[0] === null ? have : Number(asInt(a.args[0], 'read'));
        return { kind: 'bytes', data: host.uartTake?.(port, n) ?? '' };
      },
      readline: (self) => {
        const port = self.state.port as string;
        const buffer = host.uartBuffer?.(port) ?? '';
        if (buffer.length === 0) return null;
        const end = buffer.indexOf('\n');
        return {
          kind: 'bytes',
          data: host.uartTake?.(port, end < 0 ? buffer.length : end + 1) ?? '',
        };
      },
    },
  );

  return module('machine', {
    Pin,
    ADC: esp32 ? esp32Adc(host, board, rt) : ADC,
    PWM,
    I2C: i2cClass('I2C'),
    SoftI2C: i2cClass('SoftI2C'),
    UART,
    SPI: spiClass('SPI', host, board, rt),
    SoftSPI: spiClass('SoftSPI', host, board, rt),
    Timer: timerClass(host, rt),
    // #241: the chip's real-time clock, from the Run's clock.
    RTC: rtcClass(host, rt),
    // machine.I2S (the INMP441 microphone #283, the MAX98357 amplifier #287) is
    // `machineI2s` from audio-modules.ts, added in `createModules`.
    ...(esp32 && { TouchPad: touchPadClass(board) }),
    freq: fn('freq', () => (esp32 ? 160_000_000n : 125_000_000n)),
    /**
     * `deepsleep([time_ms])` (#279): stops the Program and floats the Pins. An
     * ESP8266 wakes only with GPIO 16 (D0) wired to RST; an ESP32 starts
     * again by itself. With no time it sleeps for good.
     */
    deepsleep: fn('deepsleep', function* (a) {
      const [ms] = arity('deepsleep', a, 0, 1);
      const us = ms === undefined ? 0 : Number(asInt(ms, 'deepsleep')) * 1000;
      const call = { name: 'machine.deepsleep', object: -1, argCount: 1, returns: false };
      const r = host.call?.(call, [us], rt.now());
      if (r !== null && typeof r === 'object' && 'wait' in r) yield* rt.waitUntil(r.wait);
      return null;
    }),
    /**
     * `time_pulse_us(pin, level, timeout_us=1000000)` (#253): the length (µs)
     * of the next pulse at `level`, through the same host call as C's
     * `pulseIn`. A timeout gives -2 (this does not tell apart a pulse that
     * never started from one that never ended, which MicroPython gives -1 for).
     */
    time_pulse_us: fn('time_pulse_us', function* (a) {
      const [p, level, timeout] = arity('time_pulse_us', a, 2, 3);
      const pin = checkPin(pinNumber(p, board, 'time_pulse_us'), board, 'time_pulse_us');
      const args = [
        pin,
        asInt(level!, 'time_pulse_us') !== 0n ? 1 : 0,
        timeout === undefined ? 1_000_000 : Number(asInt(timeout, 'time_pulse_us')),
      ];
      const call = { name: 'pulseIn', object: -1, argCount: 3, returns: true };
      for (;;) {
        const r = host.call?.(call, args, rt.now());
        if (r !== null && typeof r === 'object' && 'wait' in r) {
          yield* rt.waitUntil(r.wait);
          continue;
        }
        return typeof r === 'number' && r > 0 ? BigInt(r) : -2n;
      }
    }),
  });
}

// ---- micropython ---------------------------------------------------------------

function micropythonModule(rt: Runtime): PyModule {
  let scheduled = 0;
  return module('micropython', {
    // schedule(fn, arg): fn(arg) runs soon, between statements, as a handler does (#225).
    schedule: fn('schedule', (a) => {
      const [f, value] = arity('schedule', a, 2);
      rt.interrupt(`schedule:${scheduled++}`, callback(f, 'schedule'), [value!]);
      return null;
    }),
    const: fn('const', (a) => arity('const', a, 1)[0]!),
    alloc_emergency_exception_buf: fn('alloc_emergency_exception_buf', () => null),
  });
}

// ---- dht and ssd1306 -----------------------------------------------------------

/** The board's library objects, numbered as they are made. */
export type Objects = { next: number };

function dhtModule(host: PythonHost, board: PythonBoard, rt: Runtime, objects: Objects): PyModule {
  // The board's DHT library reads the sensor on the Pin's Net (#174); with none
  // there, a measurement times out (OSError ETIMEDOUT).
  const sensor = (name: string, float: boolean) =>
    defineClass(
      name,
      (a, cls) => {
        const pin = checkPin(pinNumber(arity(name, a, 1)[0], board, name), board, name);
        host.pinMode(pin, 'inputPullup', rt.now());
        const id = objects.next++;
        host.library?.('DHT.new', id, [pin, float ? 22 : 11], rt.now());
        return object(cls, { pin, id, temperature: 0, humidity: 0 });
      },
      {
        measure: (self) => {
          const id = self.state.id as number;
          const t = host.library?.('DHT.readTemperature', id, [0], rt.now());
          const h = host.library?.('DHT.readHumidity', id, [], rt.now());
          if (typeof t !== 'number' || typeof h !== 'number' || Number.isNaN(t) || Number.isNaN(h))
            return osError(110, 'ETIMEDOUT');
          self.state.temperature = t;
          self.state.humidity = h;
          return null;
        },
        temperature: (self) => {
          const t = self.state.temperature as number;
          return float ? t : BigInt(Math.trunc(t));
        },
        humidity: (self) => {
          const h = self.state.humidity as number;
          return float ? h : BigInt(Math.trunc(h));
        },
      },
    );
  return module('dht', { DHT11: sensor('DHT11', false), DHT22: sensor('DHT22', true) });
}

function ssd1306Module(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  // Drawn by the board's SSD1306 library, as C's `Adafruit_SSD1306` is (#173). The
  // screen's first command goes over I2C; with no screen answering it fails (OSError EIO).
  const call = (self: PyObject, method: string, args: readonly (number | string)[] = []) =>
    host.library?.(`Adafruit_SSD1306.${method}`, self.state.id as number, args, rt.now());
  const ints = (name: string, a: Args, min: number, max = min) =>
    arity(name, a, min, max).map((v) => Number(asInt(v, name)));
  /** A drawing method: its arguments, then the colour (1 when left out). */
  const draw = (name: string, method: string, count: number) => (self: PyObject, a: Args) => {
    const n = ints(name, a, count, count + 1);
    call(self, method, [...n.slice(0, count), n[count] ?? 1]);
    return null;
  };
  const screen = defineClass(
    'SSD1306_I2C',
    (a, cls) => {
      const [w, h, , addr] = arity('SSD1306_I2C', a, 3, 4);
      const width = Number(asInt(w!, 'SSD1306_I2C'));
      const height = Number(asInt(h!, 'SSD1306_I2C'));
      const at = addr === undefined ? 0x3c : Number(asInt(addr, 'SSD1306_I2C')) & 0x7f;
      if (!host.library || !(host.i2cScan?.(rt.now()) ?? []).includes(at)) return osError(5, 'EIO');
      const self = object(cls, {
        id: objects.next++,
        cls: 'Adafruit_SSD1306',
        buffered: true,
        contrast: true,
        width,
        height,
      });
      call(self, 'new', [width, height]);
      call(self, 'begin', [2, at]);
      return self;
    },
    {
      // framebuf's other calls (ellipse, blit, rotation, contrast; #253), as SSD1306_SPI has them.
      ...screenMethods(host, rt, 1),
      fill: (self, a) => {
        call(self, 'fillScreen', ints('fill', a, 1));
        return null;
      },
      pixel: draw('pixel', 'drawPixel', 2),
      hline: draw('hline', 'drawFastHLine', 3),
      vline: draw('vline', 'drawFastVLine', 3),
      line: draw('line', 'drawLine', 4),
      rect: draw('rect', 'drawRect', 4),
      fill_rect: draw('fill_rect', 'fillRect', 4),
      text: (self, a) => {
        const [text, x, y, c] = arity('text', a, 3, 4);
        if (typeof text !== 'string')
          return raise('TypeError', 'text needs a str', 'pyType', { operation: 'text' });
        call(self, 'setCursor', [Number(asInt(x!, 'text')), Number(asInt(y!, 'text'))]);
        call(self, 'setTextColor', [c === undefined ? 1 : Number(asInt(c, 'text'))]);
        host.print?.(self.state.id as number, text, rt.now());
        return null;
      },
      show: (self) => {
        call(self, 'display');
        return null;
      },
      invert: (self, a) => {
        call(self, 'invertDisplay', ints('invert', a, 1));
        return null;
      },
      poweron: () => null,
      poweroff: () => null,
    },
  );
  // Over SPI (#230): the same library, on the SPI object's Pins, with a reset pulse that waits.
  const SSD1306_SPI = defineClass(
    'SSD1306_SPI',
    function* (a, cls): Gen<Value> {
      const [w, h, spi, dc, res, cs] = arity('SSD1306_SPI', a, 6);
      if (!host.library) return osError(19, 'ENODEV');
      const width = Number(asInt(w!, 'SSD1306_SPI'));
      const height = Number(asInt(h!, 'SSD1306_SPI'));
      const [sck, mosi] = spiBusPins(host, rt, spi, 'SSD1306_SPI');
      const pin = (v: Value | undefined) =>
        v === undefined || v === null ? -1 : pinNumber(v, board, 'SSD1306_SPI');
      const self = object(cls, {
        id: objects.next++,
        cls: 'Adafruit_SSD1306',
        buffered: true,
        contrast: true,
        width,
        height,
      });
      const send = function* (method: string, args: readonly HostArg[]): Gen<void> {
        for (;;) {
          const r = host.library?.(
            `Adafruit_SSD1306.${method}`,
            self.state.id as number,
            args,
            rt.now(),
          );
          if (r !== null && typeof r === 'object' && 'wait' in r && typeof r.wait === 'number') {
            yield* rt.waitUntil(r.wait);
            continue;
          }
          return;
        }
      };
      yield* send('new', [width, height, mosi!, sck!, pin(dc), pin(res), pin(cs)]);
      yield* send('begin', [2]);
      return self;
    },
    screenMethods(host, rt, 1),
    { properties: sizeProperties },
  );
  return module('ssd1306', { SSD1306_I2C: screen, SSD1306_SPI });
}

// ---- gpiozero (Pi-style board) ---------------------------------------------------

function gpiozeroModule(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const gpio = (a: Args, index: number, key: string, name: string) =>
    checkPin(pinNumber(arg(a, index, key), board, name), board, name);
  const flag = (a: Args, key: string, fallback: boolean) => {
    const v = a.keywords.get(key);
    return v === undefined || v === null ? fallback : truthy(v);
  };
  const level = (pin: number, duty: number, frequency: number) => {
    if (host.pwm) host.pwm(pin, duty, frequency, rt.now());
    else host.digitalWrite(pin, duty >= 0.5, rt.now());
  };

  // LED: an output that is lit or not; blink() is a slow square wave that runs by itself.
  const setLit = (self: PyObject, lit: boolean) => {
    self.state.lit = lit;
    const high = lit === self.state.activeHigh;
    level(self.state.pin as number, high ? 1 : 0, 100);
  };
  const LED = defineClass(
    'LED',
    (a, cls) => {
      const pin = gpio(a, 0, 'pin', 'LED');
      host.pinMode(pin, 'output', rt.now());
      const self = object(cls, { pin, activeHigh: flag(a, 'active_high', true), lit: false });
      setLit(self, flag(a, 'initial_value', false));
      return self;
    },
    {
      on: (self) => (setLit(self, true), null),
      off: (self) => (setLit(self, false), null),
      toggle: (self) => (setLit(self, !self.state.lit), null),
      blink: (self, a) => {
        const on = asNumber(arg(a, 0, 'on_time') ?? 1, 'blink');
        const off = asNumber(arg(a, 1, 'off_time') ?? 1, 'blink');
        if (!(on > 0 && off > 0))
          raise('ValueError', 'blink times must be positive', 'pyValue', { name: 'blink' });
        const duty = on / (on + off);
        self.state.lit = true;
        level(self.state.pin as number, self.state.activeHigh ? duty : 1 - duty, 1 / (on + off));
        return null;
      },
      close: (self) => (setLit(self, false), null),
    },
    {
      properties: {
        value: {
          get: (self) => (self.state.lit ? 1n : 0n),
          set: (self, v) => (setLit(self, truthy(v)), null),
        },
        is_lit: { get: (self) => self.state.lit as boolean },
      },
    },
  );

  function* pressed(self: PyObject): Gen<boolean> {
    yield* rt.settle();
    const high = host.digitalRead(self.state.pin as number, rt.now());
    return self.state.pullUp ? !high : high;
  }
  function* waitFor(self: PyObject, a: Args, want: boolean): Gen<Value> {
    const timeout = arg(a, 0, 'timeout');
    const deadline =
      timeout === undefined || timeout === null ? Infinity : rt.now() + asNumber(timeout, 'wait');
    for (;;) {
      if ((yield* pressed(self)) === want) return true;
      if (rt.now() >= deadline) return false;
      // Poll every millisecond of simulated time, as gpiozero's own thread does.
      yield* rt.sleep(Math.min(0.001, Math.max(0, deadline - rt.now())));
    }
  }
  /**
   * `when_pressed` and the rest (#225): the callback runs as a handler at the
   * edge. `when_activated` is the same as `when_pressed`, as in gpiozero.
   */
  const whenProperty = (key: 'whenPressed' | 'whenReleased', name: string): Property => ({
    get: (self) => (self.state[key] as Value | undefined) ?? null,
    set: (self, v) => {
      self.state[key] = callback(v, name);
      if (!self.state.stop) {
        const pin = self.state.pin as number;
        self.state.stop =
          host.watchPin?.(pin, (high) => {
            const pressed = self.state.pullUp ? !high : high;
            const f = self.state[pressed ? 'whenPressed' : 'whenReleased'] as Value | undefined;
            if (f !== undefined && f !== null)
              rt.interrupt(`button:${pin}:${pressed ? 1 : 0}`, f, callbackArgs(f, self));
          }) ?? null;
      }
      return null;
    },
  });
  const Button = defineClass(
    'Button',
    (a, cls) => {
      const pin = gpio(a, 0, 'pin', 'Button');
      const pullUp = flag(a, 'pull_up', true);
      host.pinMode(pin, pullUp ? 'inputPullup' : 'input', rt.now());
      return object(cls, { pin, pullUp, stop: null });
    },
    {
      wait_for_press: (self, a) => waitFor(self, a, true),
      wait_for_release: (self, a) => waitFor(self, a, false),
      close: (self) => {
        (self.state.stop as (() => void) | null)?.();
        self.state.stop = null;
        return null;
      },
    },
    {
      properties: {
        when_pressed: whenProperty('whenPressed', 'when_pressed'),
        when_released: whenProperty('whenReleased', 'when_released'),
        when_activated: whenProperty('whenPressed', 'when_activated'),
        when_deactivated: whenProperty('whenReleased', 'when_deactivated'),
        is_pressed: { get: (self) => pressed(self) },
        value: {
          *get(self): Gen<Value> {
            return (yield* pressed(self)) ? 1n : 0n;
          },
        },
      },
    },
  );

  // PWMOutputDevice: value 0–1 is the duty cycle at `frequency` (100 Hz by default).
  const setPwm = (self: PyObject, value: number) => {
    if (!(value >= 0 && value <= 1))
      raise('ValueError', 'value must be between 0 and 1', 'pyValue', { name: 'value' });
    self.state.value = value;
    level(
      self.state.pin as number,
      self.state.activeHigh ? value : 1 - value,
      self.state.frequency as number,
    );
  };
  const makePwm = (pin: number, activeHigh: boolean, frequency: number) => {
    host.pinMode(pin, 'output', rt.now());
    return { pin, activeHigh, frequency, value: 0 };
  };
  const PWMOutputDevice = defineClass(
    'PWMOutputDevice',
    (a, cls) => {
      const pin = gpio(a, 0, 'pin', 'PWMOutputDevice');
      const self = object(
        cls,
        makePwm(
          pin,
          flag(a, 'active_high', true),
          asNumber(a.keywords.get('frequency') ?? 100, 'frequency'),
        ),
      );
      setPwm(self, asNumber(a.keywords.get('initial_value') ?? 0, 'initial_value'));
      return self;
    },
    {
      on: (self) => (setPwm(self, 1), null),
      off: (self) => (setPwm(self, 0), null),
      toggle: (self) => (setPwm(self, 1 - (self.state.value as number)), null),
      close: (self) => (setPwm(self, 0), null),
    },
    {
      properties: {
        value: {
          get: (self) => self.state.value as number,
          set: (self, v) => (setPwm(self, asNumber(v, 'value')), null),
        },
        is_active: { get: (self) => (self.state.value as number) > 0 },
        frequency: {
          get: (self) => self.state.frequency as number,
          set: (self, v) => {
            const f = asNumber(v, 'frequency');
            if (!(f > 0))
              raise('ValueError', 'frequency must be positive', 'pyValue', { name: 'frequency' });
            self.state.frequency = f;
            setPwm(self, self.state.value as number);
            return null;
          },
        },
      },
    },
  );

  // Motor: two outputs, one driven with the speed and the other low.
  const drive = (self: PyObject, value: number) => {
    if (!(value >= -1 && value <= 1))
      raise('ValueError', 'speed must be between -1 and 1', 'pyValue', { name: 'value' });
    self.state.value = value;
    const forward = self.state.forward as number;
    const backward = self.state.backward as number;
    const duty = (v: number) => (self.state.pwm ? v : v > 0 ? 1 : 0);
    level(forward, value > 0 ? duty(value) : 0, 100);
    level(backward, value < 0 ? duty(-value) : 0, 100);
  };
  const speed = (a: Args) => asNumber(arg(a, 0, 'speed') ?? 1, 'speed');
  const Motor = defineClass(
    'Motor',
    (a, cls) => {
      const forward = gpio(a, 0, 'forward', 'Motor');
      const backward = gpio(a, 1, 'backward', 'Motor');
      host.pinMode(forward, 'output', rt.now());
      host.pinMode(backward, 'output', rt.now());
      const self = object(cls, { forward, backward, pwm: flag(a, 'pwm', true), value: 0 });
      drive(self, 0);
      return self;
    },
    {
      forward: (self, a) => (drive(self, speed(a)), null),
      backward: (self, a) => (drive(self, -speed(a)), null),
      reverse: (self) => (drive(self, -(self.state.value as number)), null),
      stop: (self) => (drive(self, 0), null),
      close: (self) => (drive(self, 0), null),
    },
    {
      properties: {
        value: {
          get: (self) => self.state.value as number,
          set: (self, v) => (drive(self, asNumber(v, 'value')), null),
        },
        is_active: { get: (self) => (self.state.value as number) !== 0 },
      },
    },
  );

  return module('gpiozero', {
    LED,
    Button,
    PWMOutputDevice,
    Motor,
    ...gpiozeroDevices(host, board, rt),
  });
}

// ---- serial (pyserial) ----------------------------------------------------------

function serialModule(host: PythonHost, rt: Runtime): PyModule {
  const deadline = (self: PyObject) => {
    const timeout = self.state.timeout as number | null;
    return timeout === null ? Infinity : rt.now() + timeout;
  };
  const buffer = (self: PyObject) => host.uartBuffer?.(self.state.port as string) ?? '';
  const take = (self: PyObject, n: number): Value => ({
    kind: 'bytes',
    data: host.uartTake?.(self.state.port as string, n) ?? '',
  });
  /** Waits (ending slices) until `ready` or the timeout; bytes arriving wake the board. */
  function* wait(self: PyObject, ready: () => boolean): Gen<void> {
    const until = deadline(self);
    while (!ready() && rt.now() < until) yield* rt.waitUntil(Math.min(until, rt.now() + 0.05));
  }
  const Serial = defineClass(
    'Serial',
    (a, cls) => {
      const name = arg(a, 0, 'port');
      if (typeof name !== 'string')
        raise('TypeError', 'Serial needs a port name', 'pyType', { operation: 'Serial' });
      const baud = Number(asInt(arg(a, 1, 'baudrate') ?? 9600n, 'Serial'));
      const timeout = arg(a, 2, 'timeout');
      const port = host.uartOpen?.(name, baud) ?? null;
      if (port === null)
        raise('OSError', `could not open port ${name}`, 'pySerialPort', { port: name });
      return object(cls, {
        port,
        baud,
        timeout: timeout === undefined || timeout === null ? null : asNumber(timeout, 'timeout'),
      });
    },
    {
      write: (self, a) => {
        const data = bytesOf(arity('write', a, 1)[0]!, 'write');
        host.uartWrite?.(self.state.port as string, data, rt.now());
        return BigInt(data.length);
      },
      *read(self, a): Gen<Value> {
        const size = Number(asInt(arg(a, 0, 'size') ?? 1n, 'read'));
        yield* wait(self, () => buffer(self).length >= size);
        return take(self, size);
      },
      *readline(self): Gen<Value> {
        yield* wait(self, () => buffer(self).includes('\n'));
        const data = buffer(self);
        const end = data.indexOf('\n');
        return take(self, end < 0 ? data.length : end + 1);
      },
      reset_input_buffer: (self) => (take(self, buffer(self).length), null),
      flush: () => null,
      close: () => null,
    },
    {
      properties: {
        in_waiting: { get: (self) => BigInt(buffer(self).length) },
        is_open: { get: () => true },
        port: { get: (self) => self.state.port as string },
        baudrate: { get: (self) => BigInt(self.state.baud as number) },
      },
    },
  );
  return module('serial', { Serial });
}
