import type { Runtime } from './interpreter';
import { arg, defineClass, object, pinNumber, type PythonBoard, type PythonHost } from './modules';
import { arity, asInt } from './operations';
import { raise, type Gen, type PyClass, type PyObject, type Value } from './values';

/**
 * What MicroPython's `machine` has only on the ESP32 port (#226, ADR-0061):
 * the ADC with its attenuation, PWM's 10-bit `duty()`, and `TouchPad`.
 */

/** Whether a board runs MicroPython's ESP32 port (the ESP32- and ESP32-S3-style boards). */
export const isEsp32 = (board: PythonBoard): boolean => board.chip?.startsWith('ESP32') ?? false;

/**
 * The highest voltage each attenuation reads (V), as MicroPython's docs give
 * them: 0 dB is the default, so a reading is full at about 1 V. At 11 dB the
 * real converter tops out a little under the 3.3 V supply; here it reads the
 * whole supply, as C's `analogRead` does.
 */
export const ESP32_ATTENUATION_VOLTS: readonly number[] = [1.0, 1.34, 2.0, 3.3];

/** `ADC(Pin(34), atten=ADC.ATTN_11DB)`: `read()` 0–4095, `read_u16()`, `read_uv()`, `atten()`, `width()`. */
export function esp32Adc(host: PythonHost, board: PythonBoard, rt: Runtime): PyClass {
  const supply = board.logicVoltage ?? 3.3;
  const attenuation = (v: Value, name: string): number => {
    const n = Number(asInt(v, name));
    if (!(n >= 0 && n < ESP32_ATTENUATION_VOLTS.length))
      raise('ValueError', 'invalid attenuation', 'pyValue', { name });
    return n;
  };
  /** The voltage on the Pin (V), and the 12-bit reading at the attenuation set. */
  function* sample(self: PyObject): Gen<{ volts: number; raw: number }> {
    yield* rt.settle();
    const steps = 2 ** board.adcBits;
    const counts = host.analogRead(self.state.pin as number, rt.now());
    // The middle of the count's step, as a voltage.
    const volts = Math.min(supply, ((counts + 0.5) / steps) * supply);
    const full = ESP32_ATTENUATION_VOLTS[self.state.atten as number]!;
    return { volts: Math.min(volts, full), raw: Math.min(4095, Math.floor((volts / full) * 4096)) };
  }
  return defineClass(
    'ADC',
    (a, cls) => {
      const pin = pinNumber(arg(a, 0, 'pin'), board, 'ADC');
      if (!board.analog(pin))
        raise('ValueError', `invalid Pin for ADC: ${pin}`, 'pin', { pin, function: 'ADC' });
      const atten = a.keywords.get('atten');
      return object(cls, {
        pin,
        atten: atten === undefined ? 0 : attenuation(atten, 'ADC'),
        bits: 12,
      });
    },
    {
      *read(self): Gen<Value> {
        const { raw } = yield* sample(self);
        return BigInt(raw >> (12 - (self.state.bits as number)));
      },
      *read_u16(self): Gen<Value> {
        const { raw } = yield* sample(self);
        return BigInt(Math.round((raw * 65535) / 4095));
      },
      *read_uv(self): Gen<Value> {
        const { volts } = yield* sample(self);
        return BigInt(Math.round(volts * 1e6));
      },
      atten: (self, a) => {
        self.state.atten = attenuation(arity('atten', a, 1)[0]!, 'atten');
        return null;
      },
      width: (self, a) => {
        const w = Number(asInt(arity('width', a, 1)[0]!, 'width'));
        if (!(w >= 0 && w <= 3)) raise('ValueError', 'invalid width', 'pyValue', { name: 'width' });
        self.state.bits = 9 + w;
        return null;
      },
    },
    {
      attrs: {
        ATTN_0DB: 0n,
        ATTN_2_5DB: 1n,
        ATTN_6DB: 2n,
        ATTN_11DB: 3n,
        WIDTH_9BIT: 0n,
        WIDTH_10BIT: 1n,
        WIDTH_11BIT: 2n,
        WIDTH_12BIT: 3n,
      },
    },
  );
}

/** PWM's `duty()` on the ESP32: 0–1023, read or set (`duty_u16` is the same, ×64). */
export function esp32PwmDuty(apply: (self: PyObject) => void) {
  return (self: PyObject, a: { readonly args: readonly Value[] }): Value => {
    if (a.args[0] === undefined)
      return BigInt(Math.round(((self.state.duty as number) * 1023) / 65535));
    const duty = Math.max(0, Math.min(1023, Number(asInt(a.args[0], 'duty'))));
    self.state.duty = Math.round((duty * 65535) / 1023);
    apply(self);
    return null;
  };
}

/**
 * What `TouchPad.read()` gives with nothing touching the pad: about 600 on
 * the ESP32 (it falls when a finger is on it), and about 28 000 on the
 * ESP32-S3 (it rises). Nothing on the Bench touches a pad yet, so it always
 * reads untouched.
 */
export const TOUCH_UNTOUCHED: Readonly<Record<'esp32' | 'esp32s3', number>> = {
  esp32: 600,
  esp32s3: 28_000,
};

/** `TouchPad(Pin(4))`: `read()` and `config(value)` on a touch-capable Pin. */
export function touchPadClass(board: PythonBoard): PyClass {
  const untouched = board.chip === 'ESP32-S3' ? TOUCH_UNTOUCHED.esp32s3 : TOUCH_UNTOUCHED.esp32;
  return defineClass(
    'TouchPad',
    (a, cls) => {
      const pin = pinNumber(arity('TouchPad', a, 1)[0], board, 'TouchPad');
      if (!board.touch?.(pin))
        raise('ValueError', `invalid pin for touchpad: ${pin}`, 'pin', {
          pin,
          function: 'TouchPad',
        });
      return object(cls, { pin, threshold: 0 });
    },
    {
      read: () => BigInt(untouched),
      config: (self, a) => {
        self.state.threshold = Number(asInt(arity('config', a, 1)[0]!, 'config'));
        return null;
      },
    },
  );
}
