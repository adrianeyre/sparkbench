import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { Scalar, ValueType } from './types';

/**
 * The weather and air sensor libraries' headers and classes (#238,
 * ADR-0103): `Adafruit_BMP280.h`, `Adafruit_BME280.h`, `Adafruit_SHT31.h`,
 * `Adafruit_AHTX0.h` and `Adafruit_SGP30.h`, with `Adafruit_Sensor.h`'s
 * `sensors_event_t` for `getEvent`. Method names, defaults and constants are
 * the real libraries'. The board side is `src/sim/environment-libraries.ts`.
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

/** The Bosch libraries' enums, written `Adafruit_BMP280::SAMPLING_X16`. */
function boschConstants(cls: string, standby: Readonly<Record<string, number>>) {
  return {
    [`${cls}::MODE_SLEEP`]: int(0),
    [`${cls}::MODE_FORCED`]: int(1),
    [`${cls}::MODE_NORMAL`]: int(3),
    [`${cls}::MODE_SOFT_RESET_CODE`]: int(0xb6),
    [`${cls}::SAMPLING_NONE`]: int(0),
    [`${cls}::SAMPLING_X1`]: int(1),
    [`${cls}::SAMPLING_X2`]: int(2),
    [`${cls}::SAMPLING_X4`]: int(3),
    [`${cls}::SAMPLING_X8`]: int(4),
    [`${cls}::SAMPLING_X16`]: int(5),
    [`${cls}::FILTER_OFF`]: int(0),
    [`${cls}::FILTER_X2`]: int(1),
    [`${cls}::FILTER_X4`]: int(2),
    [`${cls}::FILTER_X8`]: int(3),
    [`${cls}::FILTER_X16`]: int(4),
    ...Object.fromEntries(
      Object.entries(standby).map(([k, v]) => [`${cls}::STANDBY_MS_${k}`, int(v)]),
    ),
  };
}

export const ENVIRONMENT_SENSOR_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  // Adafruit's unified sensor header (`Adafruit_Sensor`, with `sensors_event_t`) is shared with
  // the motion sensors and defined once, in `motion-classes.ts`.
  Adafruit_BMP280: {
    includes: ['Wire', 'SPI', 'Adafruit_Sensor'],
    constants: {
      BMP280_ADDRESS: int(0x77),
      BMP280_ADDRESS_ALT: int(0x76),
      BMP280_CHIPID: int(0x58),
      ...boschConstants('Adafruit_BMP280', {
        '1': 0,
        '63': 1,
        '125': 2,
        '250': 3,
        '500': 4,
        '1000': 5,
        '2000': 6,
        '4000': 7,
      }),
    },
  },
  Adafruit_BME280: {
    includes: ['Wire', 'SPI', 'Adafruit_Sensor'],
    constants: {
      BME280_ADDRESS: int(0x77),
      BME280_ADDRESS_ALTERNATE: int(0x76),
      SEALEVELPRESSURE_HPA: { value: 1013.25, type: 'float' },
      ...boschConstants('Adafruit_BME280', {
        '0_5': 0,
        '62_5': 1,
        '125': 2,
        '250': 3,
        '500': 4,
        '1000': 5,
        '10': 6,
        '20': 7,
      }),
    },
  },
  Adafruit_SHT31: {
    includes: ['Wire'],
    constants: {
      SHT31_DEFAULT_ADDR: int(0x44),
      SHT31_MEAS_HIGHREP: int(0x2400),
      SHT31_SOFTRESET: int(0x30a2),
      SHT31_HEATEREN: int(0x306d),
      SHT31_HEATERDIS: int(0x3066),
      SHT31_READSTATUS: int(0xf32d),
    },
  },
  Adafruit_AHTX0: {
    includes: ['Wire', 'Adafruit_Sensor'],
    constants: {
      AHTX0_I2CADDR_DEFAULT: int(0x38),
      AHTX0_STATUS_BUSY: int(0x80),
      AHTX0_STATUS_CALIBRATED: int(0x08),
    },
  },
  Adafruit_SGP30: {
    includes: ['Wire'],
    constants: { SGP30_I2CADDR_DEFAULT: int(0x58), SGP30_FEATURESET: int(0x0020) },
  },
};

/** The Bosch classes: I2C by default, `(cs)` for hardware SPI, `(cs, mosi, miso, sck)` for software SPI. */
const BOSCH_CTOR = [sig([]), sig(['int']), sig(['int', 'int', 'int', 'int'])];

const BOSCH_METHODS = {
  begin: sig(['int', 'int'], 'bool', 0),
  sensorID: sig([], 'uint'),
  readTemperature: sig([], 'float'),
  readPressure: sig([], 'float'),
  readAltitude: sig(['float'], 'float', 0),
  seaLevelForAltitude: sig(['float', 'float'], 'float'),
  takeForcedMeasurement: sig([], 'bool'),
} as const;

export const ENVIRONMENT_SENSOR_CLASSES: Readonly<Record<string, LibraryClass>> = {
  // `sensors_event_t` (one reading, `aht.getEvent(&humidity, &temp)` fills two) is defined once,
  // with every unified-sensor field, in `motion-classes.ts`.
  /** A BMP280 (Adafruit_BMP280): `Adafruit_BMP280 bmp;` then `bmp.begin(0x76)`. */
  Adafruit_BMP280: {
    header: 'Adafruit_BMP280',
    ctor: BOSCH_CTOR,
    methods: {
      ...BOSCH_METHODS,
      getStatus: sig([], 'uint'),
      reset: sig([]),
      waterBoilingPoint: sig(['float'], 'float'),
      setSampling: sig(['int', 'int', 'int', 'int', 'int'], 'void', 0),
    },
  },
  /** A BME280 (Adafruit_BME280): `Adafruit_BME280 bme;` then `bme.begin(0x76)`. */
  Adafruit_BME280: {
    header: 'Adafruit_BME280',
    ctor: BOSCH_CTOR,
    methods: {
      ...BOSCH_METHODS,
      begin: sig(['int', 'object'], 'bool', 0),
      readHumidity: sig([], 'float'),
      setSampling: sig(['int', 'int', 'int', 'int', 'int', 'int'], 'void', 0),
      setTemperatureCompensation: sig(['float']),
      getTemperatureCompensation: sig([], 'float'),
    },
  },
  /** An SHT31 (Adafruit_SHT31): `Adafruit_SHT31 sht31 = Adafruit_SHT31();`. */
  Adafruit_SHT31: {
    header: 'Adafruit_SHT31',
    ctor: sig(['object'], 'void', 0),
    methods: {
      begin: sig(['int'], 'bool', 0),
      readTemperature: sig([], 'float'),
      readHumidity: sig([], 'float'),
      readBoth: sig([], 'bool', undefined, ['float', 'float']),
      heater: sig(['bool']),
      isHeaterEnabled: sig([], 'bool'),
      readStatus: sig([], 'uint'),
      reset: sig([]),
    },
  },
  /** An AHT20 or AHT10 (Adafruit_AHTX0): `aht.getEvent(&humidity, &temp)`. */
  Adafruit_AHTX0: {
    header: 'Adafruit_AHTX0',
    methods: {
      begin: sig(['object', 'int', 'int'], 'bool', 0),
      getEvent: sig(['object', 'object'], 'bool'),
      getStatus: sig([], 'uint'),
    },
  },
  /** An SGP30 (Adafruit_SGP30): `sgp.IAQmeasure()` then `sgp.eCO2` and `sgp.TVOC`. */
  Adafruit_SGP30: {
    header: 'Adafruit_SGP30',
    methods: {
      begin: sig(['object', 'bool'], 'bool', 0),
      IAQinit: sig([], 'bool'),
      IAQmeasure: sig([], 'bool'),
      IAQmeasureRaw: sig([], 'bool'),
      getIAQBaseline: sig([], 'bool', undefined, ['uint', 'uint']),
      setIAQBaseline: sig(['uint', 'uint'], 'bool'),
      setHumidity: sig(['uint'], 'bool'),
    },
    properties: { TVOC: 'uint', eCO2: 'uint', rawH2: 'uint', rawEthanol: 'uint' },
  },
};
