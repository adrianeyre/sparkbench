import type { Runtime } from './interpreter';
import {
  arg,
  checkPin,
  defineClass,
  module,
  object,
  osError,
  pinNumber,
  type Objects,
  type OwnBus,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { arity, asInt, asNumber } from './operations';
import { raise, type Args, type Gen, type PyModule, type PyObject, type Value } from './values';

/**
 * MicroPython modules for the #240 sensors (ADR-0093), on top of the board's
 * Built-in libraries (`force-libraries.ts`) as C's are, with the calls of the
 * MicroPython drivers people use:
 *
 * - `hx711`: `HX711(clock_pin, data_pin, gain=128)` with `read`,
 *   `read_average`, `read_lowpass`, `tare`, `get_value`, `get_units`,
 *   `set_scale`, `set_offset`, `set_gain`, `power_down`, `power_up`.
 * - `ina219`: `INA219(shunt_ohms, i2c, address=0x40)` with `configure`,
 *   `voltage`, `supply_voltage`, `current`, `power`, `shunt_voltage`.
 * - `max30102`: `MAX30102(i2c=i2c)` with `setup_sensor`, `check`,
 *   `available`, `pop_red_from_storage`, `pop_ir_from_storage` and the setters.
 *
 * With nothing answering they raise `OSError`, as the real drivers do. On
 * the Pi-style board `hx711` takes GPIO numbers, and the I2C ones take no bus
 * and use the board's own (`OwnBus`): `INA219(0.1)`, as pi-ina219, whose
 * second argument is `max_expected_amps`, and `MAX30102()`.
 */

type Call = (method: string, args?: readonly (number | string)[]) => unknown;

/** A library call that may have to wait (a conversion, a sample): waits, then asks again. */
function* waitFor(rt: Runtime, call: () => unknown): Gen<number> {
  for (;;) {
    const r = call();
    if (r !== null && typeof r === 'object' && 'wait' in r) {
      yield* rt.waitUntil(Number((r as { wait: number }).wait));
      continue;
    }
    return typeof r === 'number' ? r : 0;
  }
}

const libCall =
  (host: PythonHost, rt: Runtime, cls: string, id: number): Call =>
  (method, args = []) =>
    host.library?.(`${cls}.${method}`, id, args, rt.now());

// ---- hx711 -------------------------------------------------------------------

export function hx711Module(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const call = (self: PyObject): Call => self.state.call as Call;
  function* raw(self: PyObject): Gen<number> {
    // The driver waits up to half a second for DOUT to go low, then gives up.
    if (call(self)('found') !== 1) return osError(5, 'Sensor does not respond');
    return yield* waitFor(rt, () => call(self)('read'));
  }
  function* readAverage(self: PyObject, times: number): Gen<number> {
    let sum = 0;
    for (let i = 0; i < times; i++) sum += yield* raw(self);
    return sum / times;
  }
  function* lowpass(self: PyObject): Gen<number> {
    const tc = self.state.timeConstant as number;
    const filtered = self.state.filtered as number;
    self.state.filtered = filtered + tc * ((yield* raw(self)) - filtered);
    return self.state.filtered as number;
  }
  function* setGain(self: PyObject, gain: number): Gen<void> {
    call(self)('begin', [self.state.data as number, self.state.clock as number, gain]);
    // The driver reads twice: once to set the gain, once to start the filter.
    yield* raw(self);
    self.state.filtered = yield* raw(self);
  }
  const HX711 = defineClass(
    'HX711',
    function* (a, cls): Gen<Value> {
      arity('HX711', a, 0, 3);
      const clockArg = arg(a, 0, 'clock') ?? a.keywords.get('pd_sck_pin');
      const dataArg = arg(a, 1, 'data') ?? a.keywords.get('dout_pin');
      const clock = checkPin(pinNumber(clockArg, board, 'HX711'), board, 'HX711');
      const data = checkPin(pinNumber(dataArg, board, 'HX711'), board, 'HX711');
      const gain = Number(asInt(arg(a, 2, 'gain') ?? 128n, 'HX711'));
      if (gain !== 128 && gain !== 64 && gain !== 32)
        raise('ValueError', 'gain must be 128, 64 or 32', 'pyValue', { name: 'HX711' });
      host.pinMode(clock, 'output', rt.now());
      host.digitalWrite(clock, false, rt.now());
      host.pinMode(data, 'input', rt.now());
      const id = objects.next++;
      const self = object(cls, {
        clock,
        data,
        gain,
        offset: 0,
        scale: 1,
        timeConstant: 0.25,
        filtered: 0,
        call: libCall(host, rt, 'HX711', id),
      });
      yield* setGain(self, gain);
      return self;
    },
    {
      *read(self): Gen<Value> {
        return BigInt(yield* raw(self));
      },
      *read_average(self, a): Gen<Value> {
        const times = Number(asInt(arg(a, 0, 'times') ?? 3n, 'read_average'));
        return yield* readAverage(self, Math.max(1, times));
      },
      *read_lowpass(self): Gen<Value> {
        return yield* lowpass(self);
      },
      *get_value(self): Gen<Value> {
        return (yield* lowpass(self)) - (self.state.offset as number);
      },
      *get_units(self): Gen<Value> {
        const value = (yield* lowpass(self)) - (self.state.offset as number);
        return value / (self.state.scale as number);
      },
      *tare(self, a): Gen<Value> {
        const times = Number(asInt(arg(a, 0, 'times') ?? 15n, 'tare'));
        self.state.offset = yield* readAverage(self, Math.max(1, times));
        return null;
      },
      set_scale: (self, a) => {
        const scale = asNumber(arity('set_scale', a, 1)[0]!, 'set_scale');
        if (scale === 0)
          raise('ValueError', 'scale must not be 0', 'pyValue', { name: 'set_scale' });
        self.state.scale = scale;
        return null;
      },
      set_offset: (self, a) => {
        self.state.offset = asNumber(arity('set_offset', a, 1)[0]!, 'set_offset');
        return null;
      },
      set_time_constant: (self, a) => {
        const tc = a.args[0] === undefined ? 0.25 : asNumber(a.args[0], 'set_time_constant');
        if (tc > 0 && tc < 1) self.state.timeConstant = tc;
        return null;
      },
      *set_gain(self, a): Gen<Value> {
        const gain = Number(asInt(arity('set_gain', a, 1)[0]!, 'set_gain'));
        if (gain !== 128 && gain !== 64 && gain !== 32)
          raise('ValueError', 'gain must be 128, 64 or 32', 'pyValue', { name: 'set_gain' });
        self.state.gain = gain;
        yield* setGain(self, gain);
        return null;
      },
      is_ready: (self) => call(self)('is_ready') === 1,
      power_down: (self) => {
        call(self)('power_down');
        host.digitalWrite(self.state.clock as number, true, rt.now());
        return null;
      },
      power_up: (self) => {
        call(self)('power_up');
        host.digitalWrite(self.state.clock as number, false, rt.now());
        return null;
      },
    },
  );
  return module('hx711', { HX711 });
}

// ---- ina219 ------------------------------------------------------------------

export function ina219Module(
  host: PythonHost,
  rt: Runtime,
  objects: Objects,
  ownBus: OwnBus,
): PyModule {
  const RANGE_16V = 0n;
  const RANGE_32V = 1n;
  const GAIN_1_40MV = 0n;
  const GAIN_2_80MV = 1n;
  const GAIN_4_160MV = 2n;
  const GAIN_8_320MV = 3n;
  const GAIN_AUTO = -1n;
  const call = (self: PyObject): Call => self.state.call as Call;
  /** Every reading goes over I2C: with nothing answering, OSError ENODEV. */
  const reading = (self: PyObject, method: string): number => {
    const value = Number(call(self)(method) ?? 0);
    if (call(self)('success') !== 1) return osError(19, 'ENODEV');
    return value;
  };
  const shuntMv = (self: PyObject) => reading(self, 'getShuntVoltage_mV');
  const INA219 = defineClass(
    'INA219',
    (a, cls) => {
      const [ohms, i2c, , addr] = arity('INA219', a, 1, 5);
      // pi-ina219's second argument is max_expected_amps: a number, not a bus.
      const bus = i2c ?? a.keywords.get('i2c');
      const amps = typeof bus === 'number' || typeof bus === 'bigint';
      if (!ownBus(amps ? undefined : bus) && bus === undefined)
        raise('TypeError', 'INA219 needs an I2C bus', 'pyType', { operation: 'INA219' });
      const shunt = asNumber(ohms!, 'INA219');
      if (!(shunt > 0))
        raise('ValueError', 'shunt_ohms must be positive', 'pyValue', { name: 'INA219' });
      const address = Number(asInt(addr ?? a.keywords.get('address') ?? 0x40n, 'INA219')) & 0x7f;
      const id = objects.next++;
      const self = object(cls, { shunt, address, call: libCall(host, rt, 'Adafruit_INA219', id) });
      call(self)('new', [address]);
      return self;
    },
    {
      configure: (self, a) => {
        const range = arg(a, 0, 'voltage_range') ?? RANGE_32V;
        const gain = arg(a, 1, 'gain') ?? GAIN_AUTO;
        const g = Number(asInt(gain, 'configure'));
        if (call(self)('begin') !== 1) return osError(19, 'ENODEV');
        // GAIN_AUTO starts at the widest range, as the driver's auto-gain ends up for big currents.
        call(self)('configure', [Number(asInt(range, 'configure')), g < 0 ? 3 : g]);
        return null;
      },
      voltage: (self) => reading(self, 'getBusVoltage_V'),
      shunt_voltage: (self) => shuntMv(self),
      supply_voltage: (self) => reading(self, 'getBusVoltage_V') + shuntMv(self) / 1000,
      current: (self) => shuntMv(self) / (self.state.shunt as number),
      power: (self) => {
        const volts = reading(self, 'getBusVoltage_V');
        return (volts * shuntMv(self)) / (self.state.shunt as number);
      },
      current_overflow: (self) => Math.abs(shuntMv(self)) >= 320,
      sleep: (self) => (call(self)('powerSave', [1]), null),
      wake: (self) => (call(self)('powerSave', [0]), null),
      reset: (self) => (call(self)('setCalibration_32V_2A'), null),
    },
    {
      attrs: {
        RANGE_16V,
        RANGE_32V,
        GAIN_1_40MV,
        GAIN_2_80MV,
        GAIN_4_160MV,
        GAIN_8_320MV,
        GAIN_AUTO,
        ADC_9BIT: 0n,
        ADC_10BIT: 1n,
        ADC_11BIT: 2n,
        ADC_12BIT: 3n,
      },
    },
  );
  return module('ina219', { INA219 });
}

// ---- max30102 ------------------------------------------------------------------

export function max30102Module(
  host: PythonHost,
  rt: Runtime,
  objects: Objects,
  ownBus: OwnBus,
): PyModule {
  const AMPS = { LOWEST: 0x02n, LOW: 0x1fn, MEDIUM: 0x7fn, HIGH: 0xffn } as const;
  const call = (self: PyObject): Call => self.state.call as Call;
  /** Whether the sensor answered when the object was made: every call needs it. */
  const present = (self: PyObject) => {
    if (self.state.found !== true) osError(19, 'ENODEV');
  };
  const queue = (self: PyObject, name: 'red' | 'ir'): number[] => self.state[name] as number[];
  /** Moves the library's stored samples into the driver's queues (`check`). */
  const drain = (self: PyObject) => {
    while (Number(call(self)('available')) > 0) {
      for (const [name, method] of [
        ['red', 'getFIFORed'],
        ['ir', 'getFIFOIR'],
      ] as const) {
        const q = queue(self, name);
        q.push(Number(call(self)(method)));
        if (q.length > STORAGE) q.shift();
      }
      call(self)('nextSample');
    }
  };
  const setter = (name: string, method: string) => (self: PyObject, a: Args) => {
    present(self);
    call(self)(method, [Number(asInt(arity(name, a, 1)[0]!, name))]);
    return null;
  };
  const MAX30102 = defineClass(
    'MAX30102',
    (a, cls) => {
      const address = Number(asInt(a.keywords.get('i2c_hex_address') ?? 0x57n, 'MAX30102'));
      ownBus(arg(a, 0, 'i2c'));
      const id = objects.next++;
      const self = object(cls, {
        address,
        red: [],
        ir: [],
        call: libCall(host, rt, 'MAX30105', id),
      });
      self.state.found = call(self)('begin', [0, 400000, address]) === 1;
      return self;
    },
    {
      setup_sensor: (self, a) => {
        present(self);
        const n = (i: number, key: string, fallback: bigint) =>
          Number(asInt(arg(a, i, key) ?? fallback, 'setup_sensor'));
        const mode = n(0, 'led_mode', 2n);
        call(self)('setup', [
          n(3, 'led_power', AMPS.MEDIUM),
          n(4, 'sample_avg', 8n),
          // The driver's led_mode 2 is red and IR, as SparkFun's 2-LED mode.
          mode === 1 ? 1 : mode === 2 ? 2 : 3,
          n(2, 'sample_rate', 400n),
          n(5, 'pulse_width', 411n),
          n(1, 'adc_range', 16384n),
        ]);
        return null;
      },
      check_part_id: (self) => {
        present(self);
        return call(self)('readPartID') === 0x15;
      },
      read_part_id: (self) => (present(self), BigInt(Number(call(self)('readPartID')))),
      check: (self) => {
        present(self);
        const n = Number(call(self)('check'));
        drain(self);
        return n > 0;
      },
      *safe_check(self, a): Gen<Value> {
        present(self);
        const ms = Number(asInt(a.args[0] ?? 250n, 'safe_check'));
        const ok = yield* waitFor(rt, () => call(self)('safeCheck', [ms]));
        drain(self);
        return ok === 1;
      },
      available: (self) => BigInt(queue(self, 'red').length),
      pop_red_from_storage: (self) => BigInt(queue(self, 'red').shift() ?? 0),
      pop_ir_from_storage: (self) => BigInt(queue(self, 'ir').shift() ?? 0),
      set_active_leds_amplitude: (self, a) => {
        present(self);
        const amp = Number(asInt(arity('set_active_leds_amplitude', a, 1)[0]!, 'amplitude'));
        call(self)('setPulseAmplitudeRed', [amp]);
        call(self)('setPulseAmplitudeIR', [amp]);
        return null;
      },
      set_pulse_amplitude_red: setter('set_pulse_amplitude_red', 'setPulseAmplitudeRed'),
      set_pulse_amplitude_it: setter('set_pulse_amplitude_it', 'setPulseAmplitudeIR'),
      set_pulse_amplitude_green: setter('set_pulse_amplitude_green', 'setPulseAmplitudeGreen'),
      set_sample_rate: (self, a) => {
        present(self);
        const rate = Number(asInt(arity('set_sample_rate', a, 1)[0]!, 'set_sample_rate'));
        const code = [50, 100, 200, 400, 800, 1000, 1600, 3200].indexOf(rate);
        if (code < 0)
          raise('ValueError', 'invalid sample rate', 'pyValue', { name: 'set_sample_rate' });
        call(self)('setSampleRate', [code << 2]);
        return null;
      },
      set_fifo_average: (self, a) => {
        present(self);
        const n = Number(asInt(arity('set_fifo_average', a, 1)[0]!, 'set_fifo_average'));
        const code = [1, 2, 4, 8, 16, 32].indexOf(n);
        if (code < 0)
          raise('ValueError', 'invalid average', 'pyValue', { name: 'set_fifo_average' });
        call(self)('setFIFOAverage', [code << 5]);
        return null;
      },
      read_temperature: (self) => (present(self), Number(call(self)('readTemperature'))),
      shutdown: (self) => (present(self), call(self)('shutDown'), null),
      wakeup: (self) => (present(self), call(self)('wakeUp'), null),
      soft_reset: (self) => (present(self), call(self)('softReset'), null),
      clear_fifo: (self) => (present(self), call(self)('clearFIFO'), null),
    },
    {
      properties: {
        i2c_address: { get: (self) => BigInt(self.state.address as number) },
      },
    },
  );
  return module('max30102', {
    MAX30102,
    MAX30105_PULSE_AMP_LOWEST: AMPS.LOWEST,
    MAX30105_PULSE_AMP_LOW: AMPS.LOW,
    MAX30105_PULSE_AMP_MEDIUM: AMPS.MEDIUM,
    MAX30105_PULSE_AMP_HIGH: AMPS.HIGH,
  });
}

/** The driver keeps this many samples of each colour. */
const STORAGE = 4;
