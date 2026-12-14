import type { LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The data converter libraries' headers and classes (#277): `Adafruit_MCP3008.h`,
 * with the real library's method names. The board side is
 * `src/sim/data-converter-libraries.ts`. The MCP4131 and 23LC1024 are reached
 * with `SPI.transfer`, which needs no header of their own.
 */

const sig = (
  args: MethodSignature['args'],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => ({ args, returns, ...(min !== undefined && { min }) });

export const DATA_CONVERTER_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  Adafruit_MCP3008: { includes: ['SPI'] },
};

export const DATA_CONVERTER_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /**
   * An MCP3008 ADC (Adafruit_MCP3008): `adc.begin()` on hardware SPI with SS,
   * `adc.begin(cs)`, or `adc.begin(sck, mosi, miso, cs)` in software.
   */
  Adafruit_MCP3008: {
    header: 'Adafruit_MCP3008',
    methods: {
      begin: [sig(['int', 'object'], 'bool', 0), sig(['int', 'int', 'int', 'int'], 'bool')],
      readADC: sig(['int'], 'int'),
      readADCDifference: sig(['int'], 'int'),
    },
  },
};
