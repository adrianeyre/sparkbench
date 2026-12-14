import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { Scalar, ValueType } from './types';

/**
 * The light and colour sensor libraries' headers and classes (#237,
 * ADR-0092): `BH1750.h`, `Adafruit_TCS34725.h` and `Adafruit_APDS9960.h`,
 * with the real libraries' method names, defaults and constants. The board
 * side is `src/sim/light-sensor-libraries.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
  out?: readonly Scalar[],
): MethodSignature => ({
  args,
  returns,
  ...(min !== undefined && { min }),
  ...(out !== undefined && { out }),
});

const int = (value: number) => ({ value, type: 'int' as const });

/** `TCS34725_INTEGRATIONTIME_50MS` …: ATIME values (256 − cycles of 2.4 ms). */
const TCS_TIMES: Readonly<Record<string, number>> = {
  '2_4MS': 0xff,
  '24MS': 0xf6,
  '50MS': 0xeb,
  '60MS': 0xe7,
  '101MS': 0xd6,
  '120MS': 0xce,
  '154MS': 0xc0,
  '180MS': 0xb5,
  '199MS': 0xad,
  '240MS': 0x9c,
  '300MS': 0x83,
  '360MS': 0x6a,
  '401MS': 0x59,
  '420MS': 0x51,
  '480MS': 0x38,
  '499MS': 0x30,
  '540MS': 0x1f,
  '600MS': 0x06,
  '614MS': 0x00,
};

export const LIGHT_SENSOR_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  BH1750: {
    includes: ['Wire'],
    // The library's modes, written `BH1750::CONTINUOUS_HIGH_RES_MODE`.
    constants: {
      'BH1750::UNCONFIGURED': int(0),
      'BH1750::CONTINUOUS_HIGH_RES_MODE': int(0x10),
      'BH1750::CONTINUOUS_HIGH_RES_MODE_2': int(0x11),
      'BH1750::CONTINUOUS_LOW_RES_MODE': int(0x13),
      'BH1750::ONE_TIME_HIGH_RES_MODE': int(0x20),
      'BH1750::ONE_TIME_HIGH_RES_MODE_2': int(0x21),
      'BH1750::ONE_TIME_LOW_RES_MODE': int(0x23),
    },
  },
  Adafruit_TCS34725: {
    includes: ['Wire'],
    constants: {
      ...Object.fromEntries(
        Object.entries(TCS_TIMES).map(([k, v]) => [`TCS34725_INTEGRATIONTIME_${k}`, int(v)]),
      ),
      TCS34725_GAIN_1X: int(0),
      TCS34725_GAIN_4X: int(1),
      TCS34725_GAIN_16X: int(2),
      TCS34725_GAIN_60X: int(3),
      TCS34725_ADDRESS: int(0x29),
      TCS34725_ENABLE: int(0x00),
      TCS34725_ATIME: int(0x01),
      TCS34725_CONTROL: int(0x0f),
      TCS34725_ID: int(0x12),
      TCS34725_STATUS: int(0x13),
      TCS34725_CDATAL: int(0x14),
      TCS34725_RDATAL: int(0x16),
      TCS34725_GDATAL: int(0x18),
      TCS34725_BDATAL: int(0x1a),
    },
  },
  Adafruit_APDS9960: {
    includes: ['Wire'],
    constants: {
      APDS9960_ADDRESS: int(0x39),
      APDS9960_UP: int(1),
      APDS9960_DOWN: int(2),
      APDS9960_LEFT: int(3),
      APDS9960_RIGHT: int(4),
      APDS9960_AGAIN_1X: int(0),
      APDS9960_AGAIN_4X: int(1),
      APDS9960_AGAIN_16X: int(2),
      APDS9960_AGAIN_64X: int(3),
    },
  },
};

const RGBC: readonly Scalar[] = ['uint', 'uint', 'uint', 'uint'];

export const LIGHT_SENSOR_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** A BH1750 light meter (claws/BH1750): `BH1750 lightMeter(0x23);`. */
  BH1750: {
    header: 'BH1750',
    ctor: sig(['int'], 'void', 0),
    methods: {
      begin: sig(['int', 'int', 'object'], 'bool', 0),
      configure: sig(['int'], 'bool'),
      setMTreg: sig(['int'], 'bool'),
      measurementReady: sig(['bool'], 'bool', 0),
      readLightLevel: sig([], 'float'),
    },
  },
  /**
   * A TCS34725 colour sensor (Adafruit_TCS34725):
   * `Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);`.
   */
  Adafruit_TCS34725: {
    header: 'Adafruit_TCS34725',
    ctor: sig(['int', 'int'], 'void', 0),
    methods: {
      begin: sig(['int', 'object'], 'bool', 0),
      setIntegrationTime: sig(['int']),
      setGain: sig(['int']),
      enable: sig([]),
      disable: sig([]),
      getRawData: sig([], 'void', undefined, RGBC),
      getRawDataOneShot: sig([], 'void', undefined, RGBC),
      getRGB: sig([], 'void', undefined, ['float', 'float', 'float']),
      calculateColorTemperature: sig(['uint', 'uint', 'uint'], 'uint'),
      calculateColorTemperature_dn40: sig(['uint', 'uint', 'uint', 'uint'], 'uint'),
      calculateLux: sig(['uint', 'uint', 'uint'], 'uint'),
      setInterrupt: sig(['bool']),
      clearInterrupt: sig([]),
      setIntLimits: sig(['uint', 'uint']),
      write8: sig(['byte', 'byte']),
      read8: sig(['byte'], 'byte'),
      read16: sig(['byte'], 'uint'),
    },
  },
  /** An APDS-9960 gesture, proximity and colour sensor (Adafruit_APDS9960). */
  Adafruit_APDS9960: {
    header: 'Adafruit_APDS9960',
    methods: {
      begin: sig(['int', 'int', 'int', 'object'], 'bool', 0),
      enable: sig(['bool'], 'void', 0),
      enableProximity: sig(['bool'], 'void', 0),
      enableGesture: sig(['bool'], 'void', 0),
      enableColor: sig(['bool'], 'void', 0),
      enableProximityInterrupt: sig([]),
      disableProximityInterrupt: sig([]),
      enableColorInterrupt: sig([]),
      disableColorInterrupt: sig([]),
      enableGestureInterrupt: sig([]),
      disableGestureInterrupt: sig([]),
      setProximityInterruptThreshold: sig(['byte', 'byte', 'byte'], 'void', 2),
      clearInterrupt: sig([]),
      setADCIntegrationTime: sig(['uint']),
      getADCIntegrationTime: sig([], 'float'),
      setADCGain: sig(['int']),
      readProximity: sig([], 'byte'),
      gestureValid: sig([], 'bool'),
      readGesture: sig([], 'byte'),
      colorDataReady: sig([], 'bool'),
      getColorData: sig([], 'void', undefined, RGBC),
      calculateColorTemperature: sig(['uint', 'uint', 'uint'], 'uint'),
      calculateLux: sig(['uint', 'uint', 'uint'], 'uint'),
    },
  },
};
