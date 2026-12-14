import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The #245 libraries' headers and classes (ADR-0105), with the real
 * libraries' method names, defaults and constants: Rob Tillaart's
 * `PCF8574.h`, `Adafruit_MCP23X17.h`, `Adafruit_ADS1X15.h` (its
 * `Adafruit_ADS1115` and `Adafruit_ADS1015`) and `Adafruit_MCP4725.h`. The
 * 24LC256 needs none: Programs talk to it with `Wire`. The board side is
 * `src/sim/expander-libraries.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => ({
  args,
  returns,
  ...(min !== undefined && { min }),
});

const int = (value: number) => ({ value, type: 'int' as const });

/** The ADS1X15 gains: the PGA bits of the config register. */
export const ADS1X15_GAINS: Readonly<Record<string, number>> = {
  GAIN_TWOTHIRDS: 0x0000,
  GAIN_ONE: 0x0200,
  GAIN_TWO: 0x0400,
  GAIN_FOUR: 0x0600,
  GAIN_EIGHT: 0x0800,
  GAIN_SIXTEEN: 0x0a00,
};

const ADS1115_RATE_NAMES = [8, 16, 32, 64, 128, 250, 475, 860];
const ADS1015_RATE_NAMES = [128, 250, 490, 920, 1600, 2400, 3300];

export const EXPANDER_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  PCF8574: {
    includes: ['Wire'],
    constants: {
      PCF8574_OK: int(0x00),
      PCF8574_PIN_ERROR: int(0x81),
      PCF8574_I2C_ERROR: int(0x82),
      PCF8574_INITIAL_VALUE: int(0xff),
    },
  },
  Adafruit_MCP23X17: {
    includes: ['Wire'],
    constants: { MCP23XXX_ADDR: int(0x20), MCP23XXX_INT_ERR: int(255) },
  },
  Adafruit_ADS1X15: {
    includes: ['Wire'],
    constants: {
      ...Object.fromEntries(Object.entries(ADS1X15_GAINS).map(([k, v]) => [k, int(v)])),
      ...Object.fromEntries(
        ADS1115_RATE_NAMES.map((r, i) => [`RATE_ADS1115_${r}SPS`, int(i << 5)]),
      ),
      ...Object.fromEntries(
        ADS1015_RATE_NAMES.map((r, i) => [`RATE_ADS1015_${r}SPS`, int(i << 5)]),
      ),
      ADS1X15_ADDRESS: int(0x48),
      ADS1X15_REG_CONFIG_MUX_DIFF_0_1: int(0x0000),
      ADS1X15_REG_CONFIG_MUX_DIFF_0_3: int(0x1000),
      ADS1X15_REG_CONFIG_MUX_DIFF_1_3: int(0x2000),
      ADS1X15_REG_CONFIG_MUX_DIFF_2_3: int(0x3000),
      ADS1X15_REG_CONFIG_MUX_SINGLE_0: int(0x4000),
      ADS1X15_REG_CONFIG_MUX_SINGLE_1: int(0x5000),
      ADS1X15_REG_CONFIG_MUX_SINGLE_2: int(0x6000),
      ADS1X15_REG_CONFIG_MUX_SINGLE_3: int(0x7000),
    },
  },
  Adafruit_MCP4725: {
    includes: ['Wire'],
    constants: { MCP4725_I2CADDR_DEFAULT: int(0x62) },
  },
};

const ads1x15 = (header: string): LibraryClass => ({
  header,
  methods: {
    begin: sig(['int', 'object'], 'bool', 0),
    setGain: sig(['int']),
    getGain: sig([], 'int'),
    setDataRate: sig(['int']),
    getDataRate: sig([], 'int'),
    readADC_SingleEnded: sig(['int'], 'int'),
    readADC_Differential_0_1: sig([], 'int'),
    readADC_Differential_0_3: sig([], 'int'),
    readADC_Differential_1_3: sig([], 'int'),
    readADC_Differential_2_3: sig([], 'int'),
    startComparator_SingleEnded: sig(['int', 'int']),
    getLastConversionResults: sig([], 'int'),
    computeVolts: sig(['int'], 'float'),
    startADCReading: sig(['int', 'bool']),
    conversionComplete: sig([], 'bool'),
  },
});

export const EXPANDER_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** A PCF8574 (Rob Tillaart's library): `PCF8574 pcf(0x20);`. */
  PCF8574: {
    header: 'PCF8574',
    ctor: sig(['int', 'object'], 'void', 0),
    methods: {
      begin: sig(['byte'], 'bool', 0),
      isConnected: sig([], 'bool'),
      setAddress: sig(['int'], 'bool'),
      getAddress: sig([], 'int'),
      read8: sig([], 'byte'),
      read: sig(['int'], 'byte'),
      value: sig([], 'byte'),
      write8: sig(['byte']),
      write: sig(['int', 'byte']),
      valueOut: sig([], 'byte'),
      readButton8: sig(['byte'], 'byte', 0),
      readButton: sig(['int'], 'byte'),
      setButtonMask: sig(['byte']),
      getButtonMask: sig([], 'byte'),
      toggle: sig(['int']),
      toggleMask: sig(['byte'], 'void', 0),
      shiftRight: sig(['int'], 'void', 0),
      shiftLeft: sig(['int'], 'void', 0),
      rotateRight: sig(['int'], 'void', 0),
      rotateLeft: sig(['int'], 'void', 0),
      reverse: sig([]),
      select: sig(['int']),
      selectN: sig(['int']),
      selectNone: sig([]),
      selectAll: sig([]),
      lastError: sig([], 'int'),
    },
  },
  /** An MCP23017 (Adafruit_MCP23X17): Pins 0–7 are GPA0–GPA7, 8–15 GPB0–GPB7. */
  Adafruit_MCP23X17: {
    header: 'Adafruit_MCP23X17',
    methods: {
      begin_I2C: sig(['int', 'object'], 'bool', 0),
      pinMode: sig(['int', 'int']),
      digitalRead: sig(['int'], 'int'),
      digitalWrite: sig(['int', 'int']),
      readGPIOA: sig([], 'byte'),
      writeGPIOA: sig(['byte']),
      readGPIOB: sig([], 'byte'),
      writeGPIOB: sig(['byte']),
      readGPIOAB: sig([], 'uint'),
      writeGPIOAB: sig(['uint']),
      readGPIO: sig(['int'], 'byte', 0),
      writeGPIO: sig(['byte', 'int'], 'void', 1),
      setupInterrupts: sig(['bool', 'bool', 'int']),
      setupInterruptPin: sig(['int', 'int'], 'void', 1),
      disableInterruptPin: sig(['int']),
      clearInterrupts: sig([]),
      getLastInterruptPin: sig([], 'byte'),
      getCapturedInterrupt: sig([], 'uint'),
    },
  },
  /** An ADS1115 (Adafruit_ADS1X15): `ads.begin()`, then `readADC_SingleEnded(0)`. */
  Adafruit_ADS1115: ads1x15('Adafruit_ADS1X15'),
  /** The 12-bit ADS1015's class: on an ADS1115 it reads the top 12 bits. */
  Adafruit_ADS1015: ads1x15('Adafruit_ADS1X15'),
  /** An MCP4725 DAC (Adafruit_MCP4725): `dac.begin(0x62)`, `dac.setVoltage(2048, false)`. */
  Adafruit_MCP4725: {
    header: 'Adafruit_MCP4725',
    methods: {
      begin: sig(['int', 'object'], 'bool', 0),
      setVoltage: sig(['uint', 'bool', 'ulong'], 'bool', 2),
    },
  },
};
