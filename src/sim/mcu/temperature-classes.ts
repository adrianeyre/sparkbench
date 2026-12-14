import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The temperature sensor libraries' headers and classes (#238, ADR-0112):
 * `OneWire.h`, `DallasTemperature.h` and `max6675.h`, with the real
 * libraries' method names and constants. The board side is
 * `src/sim/temperature-libraries.ts`. A `DeviceAddress` is 8 bytes
 * (`LIBRARY_ARRAY_TYPES`), so `DeviceAddress probe;` declares one.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => (min === undefined ? { args, returns } : { args, returns, min });

const int = (value: number) => ({ value, type: 'int' as const });

export const TEMPERATURE_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  // `OneWire::crc8(addr, 7)`, as the library's examples call it.
  OneWire: { functions: { 'OneWire::crc8': sig(['array', 'byte'], 'byte') } },
  DallasTemperature: {
    includes: ['OneWire'],
    constants: {
      DEVICE_DISCONNECTED_C: { value: -127, type: 'float' },
      DEVICE_DISCONNECTED_F: { value: -196.6, type: 'float' },
      DEVICE_DISCONNECTED_RAW: int(-7040),
      DS18B20MODEL: int(0x28),
      DS18S20MODEL: int(0x10),
    },
  },
  max6675: {},
};

export const TEMPERATURE_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** A 1-Wire line on one Pin (Paul Stoffregen's OneWire): `OneWire oneWire(2);`. */
  OneWire: {
    header: 'OneWire',
    ctor: sig(['int'], 'void', 0),
    methods: {
      begin: sig(['int']),
      reset: sig([], 'byte'),
      select: sig(['array']),
      skip: sig([]),
      write: sig(['byte', 'byte'], 'void', 1),
      write_bytes: sig(['array', 'int', 'byte'], 'void', 2),
      read: sig([], 'byte'),
      read_bytes: sig(['array', 'int']),
      write_bit: sig(['byte']),
      read_bit: sig([], 'byte'),
      depower: sig([]),
      reset_search: sig([]),
      target_search: sig(['byte']),
      search: sig(['array', 'bool'], 'bool', 1),
      crc8: sig(['array', 'byte'], 'byte'),
    },
  },
  /**
   * DS18B20 temperature probes on a OneWire line (DallasTemperature):
   * `DallasTemperature sensors(&oneWire);`.
   */
  DallasTemperature: {
    header: 'DallasTemperature',
    ctor: sig(['object'], 'void', 0),
    methods: {
      begin: sig([]),
      getDeviceCount: sig([], 'byte'),
      getDS18Count: sig([], 'byte'),
      validAddress: sig(['array'], 'bool'),
      validFamily: sig(['array'], 'bool'),
      getAddress: sig(['array', 'byte'], 'bool'),
      isConnected: sig(['array'], 'bool'),
      getResolution: [sig([], 'byte'), sig(['array'], 'byte')],
      setResolution: [sig(['byte']), sig(['array', 'byte', 'bool'], 'bool', 2)],
      setWaitForConversion: sig(['bool']),
      getWaitForConversion: sig([], 'bool'),
      isConversionComplete: sig([], 'bool'),
      millisToWaitForConversion: sig(['byte'], 'int', 0),
      isParasitePowerMode: sig([], 'bool'),
      requestTemperatures: sig([]),
      requestTemperaturesByAddress: sig(['array'], 'bool'),
      requestTemperaturesByIndex: sig(['byte'], 'bool'),
      getTemp: sig(['array'], 'long'),
      getTempC: sig(['array'], 'float'),
      getTempF: sig(['array'], 'float'),
      getTempCByIndex: sig(['byte'], 'float'),
      getTempFByIndex: sig(['byte'], 'float'),
      toFahrenheit: sig(['float'], 'float'),
      toCelsius: sig(['float'], 'float'),
    },
  },
  /**
   * A MAX6675 thermocouple amplifier on three Pins (Adafruit's MAX6675
   * library): `MAX6675 thermocouple(SCK, CS, SO);`.
   */
  MAX6675: {
    header: 'max6675',
    ctor: sig(['int', 'int', 'int']),
    methods: {
      readCelsius: sig([], 'float'),
      readFahrenheit: sig([], 'float'),
      // The library's older spelling, still in many sketches.
      readFarenheit: sig([], 'float'),
    },
  },
};

/** Library types that are fixed-size arrays (`DeviceAddress probe;` is `uint8_t probe[8]`). */
export const TEMPERATURE_ARRAY_TYPES: Readonly<Record<string, { readonly length: number }>> = {
  DeviceAddress: { length: 8 },
};
