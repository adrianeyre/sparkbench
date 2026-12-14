/** Helpers for the Python interpreter's tests. Not used by app code. */
import { FakeHost } from '../mcu/testing';
import { compilePython, createPythonMachine, type PySliceEnd } from './index';
import type { PythonBoard, PythonHost } from './modules';

/** A recording host with PWM and serial ports, on a Pico-like board. */
export class FakePythonHost extends FakeHost implements PythonHost {
  readonly ports = new Map<string, string>();
  readonly sent: string[] = [];
  pwm(pin: number, duty: number, frequency: number, time: number): void {
    this.calls.push(`pwm ${pin} ${duty.toFixed(4)} ${frequency} @${time.toFixed(6)}`);
  }
  uartOpen(port: string): string | null {
    const name = port === '/dev/ttyUSB0' ? '/dev/ttyACM0' : port;
    if (!['UART0', 'UART1', '/dev/ttyACM0', '/dev/serial0'].includes(name)) return null;
    if (!this.ports.has(name)) this.ports.set(name, '');
    return name;
  }
  uartWrite(port: string, data: string): void {
    this.sent.push(`${port}:${data}`);
  }
  uartBuffer(port: string): string {
    return this.ports.get(port) ?? '';
  }
  uartTake(port: string, count: number): string {
    const all = this.ports.get(port) ?? '';
    this.ports.set(port, all.slice(count));
    return all.slice(0, count);
  }
}

export const FAKE_BOARD: PythonBoard = {
  adcBits: 12,
  ledBuiltin: 25,
  digital: (pin) => Number.isInteger(pin) && pin >= 0 && pin <= 28,
  analog: (pin) => (pin >= 26 && pin <= 28) || (pin >= 0 && pin <= 2),
};

export const ALL_MODULES = [
  'machine',
  'time',
  'dht',
  'ssd1306',
  'gpiozero',
  'serial',
  'bh1750',
  'nrf24l01',
  'dfplayermini',
  'tcs34725',
  'apds9960',
  'apds9960.const',
  // #239 motion and position sensors.
  'mpu6050',
  'adxl345',
  'qmc5883l',
  'vl53l0x',
  // #282 light, motion and distance sensors.
  'tsl2561',
  'veml7700',
  'as7341',
  'mpu9250',
  'bno055',
  'paj7620',
  'tfluna',
  'ina226',
  'bmp280',
  'bme280',
  'sht31',
  'ahtx0',
  'sgp30',
  'smbus2',
  'smbus',
  'spidev',
  'luma.core.interface.serial',
  'luma.core.render',
  'luma.oled.device',
  'luma.lcd.device',
  'RPLCD.i2c',
  // #238 environment sensors
  'onewire',
  'ds18x20',
  'bmp280',
  'bme280',
  'sht31',
  'ahtx0',
  'max6675',
  'sgp30',
  // #284 displays and meters
  'st7789',
  'gc9a01',
  'st7920',
  'micropython_dotstar',
  'nrf24l01',
  'dfplayermini',
  // #281 body, temperature and air sensors
  'mlx90614',
  'amg88xx',
  'max31865',
  'pms5003',
  'mhz19',
  'scd4x',
  // #285
  'rh_ask',
  'lora',
  'ds1307',
  'ds3231',
  'micropyGPS',
  'mfrc522',
];

/** Runs a Program for `seconds` of simulated time; throws on a compile error. */
export function runPython(
  source: string,
  seconds = 1e-3,
  options: { host?: FakePythonHost; budget?: number; maxSlices?: number } = {},
): { host: FakePythonHost; ends: PySliceEnd[]; error: PySliceEnd | undefined } {
  const compiled = compilePython(source, { modules: ALL_MODULES });
  if (!compiled.ok) throw new Error(compiled.errors.map((e) => e.message).join('\n'));
  const host = options.host ?? new FakePythonHost();
  const machine = createPythonMachine(compiled.program, host, FAKE_BOARD, ALL_MODULES, {
    instructionBudget: options.budget ?? 1_000_000,
  });
  const ends: PySliceEnd[] = [];
  let t = 0;
  const maxSlices = options.maxSlices ?? 100_000;
  while (t < seconds && ends.length < maxSlices) {
    const end = machine.run(t);
    ends.push(end);
    if (end.type === 'error' || end.type === 'end') break;
    t = end.resumeAt;
  }
  return { host, ends, error: ends.find((e) => e.type === 'error') };
}

/** What a Program prints (throws on a runtime error). */
export function printed(source: string): string {
  const { host, error } = runPython(source, 10);
  if (error?.type === 'error') throw new Error(error.error.message);
  return host.serial;
}
