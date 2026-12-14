import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { Scalar, ValueType } from './types';

/**
 * The #281 body, temperature and air sensor libraries' headers and classes,
 * with the real libraries' method names, defaults and constants:
 * `Adafruit_MLX90614.h`, `Adafruit_AMG88xx.h`, `Adafruit_MAX31865.h`,
 * fu-hsi's `PMS.h` (with `PMS::DATA`), WifWaf's `MHZ19.h` and Sensirion's
 * `SensirionI2CScd4x.h` (whose out-parameters are C++ references,
 * `byReference`). The board side is `src/sim/body-air-libraries.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
  out?: readonly Scalar[],
  byReference?: boolean,
): MethodSignature => ({
  args,
  returns,
  ...(min !== undefined && { min }),
  ...(out !== undefined && { out }),
  ...(byReference && { byReference }),
});

const int = (value: number) => ({ value, type: 'int' as const });
const float = (value: number) => ({ value, type: 'float' as const });

/** A Sensirion method with C++ reference out-parameters that returns its error code. */
const ref = (out: readonly Scalar[], args: readonly ArgType[] = []) =>
  sig(args, 'uint', undefined, out, true);

export const BODY_AIR_SENSOR_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  Adafruit_MLX90614: {
    includes: ['Wire'],
    constants: {
      MLX90614_I2CADDR: int(0x5a),
      MLX90614_TA: int(0x06),
      MLX90614_TOBJ1: int(0x07),
      MLX90614_TOBJ2: int(0x08),
      MLX90614_EMISS: int(0x24),
    },
  },
  Adafruit_AMG88xx: {
    includes: ['Wire'],
    constants: {
      AMG88xx_ADDRESS: int(0x69),
      AMG88xx_PIXEL_ARRAY_SIZE: int(64),
      AMG88xx_PIXEL_TEMP_CONVERSION: float(0.25),
      AMG88xx_THERMISTOR_CONVERSION: float(0.0625),
      AMG88xx_NORMAL_MODE: int(0x00),
      AMG88xx_SLEEP_MODE: int(0x10),
      AMG88xx_STAND_BY_60: int(0x20),
      AMG88xx_STAND_BY_10: int(0x21),
      AMG88xx_FPS_10: int(0),
      AMG88xx_FPS_1: int(1),
      AMG88xx_DIFFERENCE: int(0),
      AMG88xx_ABSOLUTE_VALUE: int(1),
    },
  },
  Adafruit_MAX31865: {
    includes: ['SPI'],
    constants: {
      MAX31865_2WIRE: int(0),
      MAX31865_3WIRE: int(1),
      MAX31865_4WIRE: int(0),
      MAX31865_FAULT_HIGHTHRESH: int(0x80),
      MAX31865_FAULT_LOWTHRESH: int(0x40),
      MAX31865_FAULT_REFINLOW: int(0x20),
      MAX31865_FAULT_REFINHIGH: int(0x10),
      MAX31865_FAULT_RTDINLOW: int(0x08),
      MAX31865_FAULT_OVUV: int(0x04),
      MAX31865_FAULT_NONE: int(0),
      MAX31865_FAULT_AUTO: int(1),
      MAX31865_FAULT_MANUAL_RUN: int(2),
      MAX31865_FAULT_MANUAL_FINISH: int(3),
      RTD_A: float(3.9083e-3),
      RTD_B: float(-5.775e-7),
    },
  },
  PMS: {},
  MHZ19: {
    constants: {
      RESULT_NULL: int(0),
      RESULT_OK: int(1),
      RESULT_TIMEOUT: int(2),
      RESULT_MATCH: int(3),
      RESULT_CRCERR: int(4),
      RESULT_FILTER: int(5),
      RESULT_FAILED: int(6),
    },
  },
  SensirionI2CScd4x: { includes: ['Wire'] },
};

export const BODY_AIR_SENSOR_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** An MLX90614 (Adafruit_MLX90614): `mlx.begin()`, then `mlx.readObjectTempC()`. */
  Adafruit_MLX90614: {
    header: 'Adafruit_MLX90614',
    methods: {
      begin: sig(['int', 'object'], 'bool', 0),
      readObjectTempC: sig([], 'float'),
      readAmbientTempC: sig([], 'float'),
      readObjectTempF: sig([], 'float'),
      readAmbientTempF: sig([], 'float'),
      readEmissivity: sig([], 'float'),
      writeEmissivity: sig(['float']),
      readEmissivityReg: sig([], 'uint'),
      writeEmissivityReg: sig(['uint']),
    },
  },
  /** An AMG8833 (Adafruit_AMG88xx): `amg.begin()`, then `amg.readPixels(pixels)` into `float pixels[64]`. */
  Adafruit_AMG88xx: {
    header: 'Adafruit_AMG88xx',
    methods: {
      begin: sig(['int', 'object'], 'bool', 0),
      readPixels: sig(['array', 'int'], 'void', 1),
      readPixelsRaw: sig(['array', 'int'], 'void', 1),
      readThermistor: sig([], 'float'),
      setMovingAverageMode: sig(['bool']),
      setInterruptLevels: sig(['float', 'float', 'float'], 'void', 2),
      setInterruptMode: sig(['int']),
      enableInterrupt: sig([]),
      disableInterrupt: sig([]),
      getInterrupt: sig(['array', 'int'], 'void', 1),
      clearInterrupt: sig([]),
    },
  },
  /**
   * A MAX31865 with a PT100 (Adafruit_MAX31865): `Adafruit_MAX31865 thermo
   * = Adafruit_MAX31865(10);` on the hardware SPI port with CS on 10, or
   * (cs, mosi, miso, clk) on any four Pins.
   */
  Adafruit_MAX31865: {
    header: 'Adafruit_MAX31865',
    ctor: [sig(['int'], 'void', 1), sig(['int', 'int', 'int', 'int'])],
    methods: {
      begin: sig(['int'], 'bool', 0),
      readRTD: sig([], 'uint'),
      temperature: sig(['float', 'float'], 'float'),
      calculateTemperature: sig(['uint', 'float', 'float'], 'float'),
      readFault: sig(['int'], 'byte', 0),
      clearFault: sig([]),
      enableBias: sig(['bool']),
      autoConvert: sig(['bool']),
      enable50Hz: sig(['bool']),
      setWires: sig(['int']),
      setThresholds: sig(['uint', 'uint']),
      getLowerThreshold: sig([], 'uint'),
      getUpperThreshold: sig([], 'uint'),
    },
  },
  /** A PMS5003 (fu-hsi's PMS): `PMS pms(Serial1);` then `pms.read(data)` into `PMS::DATA data;`. */
  PMS: {
    header: 'PMS',
    ctor: sig(['object']),
    methods: {
      sleep: sig([]),
      wakeUp: sig([]),
      activeMode: sig([]),
      passiveMode: sig([]),
      requestRead: sig([]),
      read: sig(['object'], 'bool'),
      readUntil: sig(['object', 'uint'], 'bool', 1),
    },
  },
  /** One PMS5003 frame (`PMS::DATA data;`): µg/m³, standard particle (SP) and atmospheric (AE). */
  'PMS::DATA': {
    header: 'PMS',
    methods: {},
    properties: {
      PM_SP_UG_1_0: 'uint',
      PM_SP_UG_2_5: 'uint',
      PM_SP_UG_10_0: 'uint',
      PM_AE_UG_1_0: 'uint',
      PM_AE_UG_2_5: 'uint',
      PM_AE_UG_10_0: 'uint',
    },
  },
  /** An MH-Z19 (WifWaf's MH-Z19): `myMHZ19.begin(Serial1);` then `myMHZ19.getCO2()`. */
  MHZ19: {
    header: 'MHZ19',
    methods: {
      begin: sig(['object']),
      autoCalibration: sig(['bool', 'byte'], 'void', 0),
      getCO2: sig(['bool', 'bool'], 'int', 0),
      getTemperature: sig(['bool', 'bool'], 'float', 0),
      getRange: sig([], 'int'),
      setRange: sig(['int'], 'void', 0),
      getABC: sig([], 'bool'),
      calibrate: sig([]),
      calibrateZero: sig([]),
      verify: sig([]),
      getAccuracy: sig(['bool'], 'byte', 0),
    },
    properties: { errorCode: 'byte' },
  },
  /**
   * An SCD40 (Sensirion's SensirionI2CScd4x): `scd4x.begin(Wire);`,
   * `scd4x.startPeriodicMeasurement();`, then `error =
   * scd4x.readMeasurement(co2, temperature, humidity);`. Each method returns
   * 0, or an error code when the sensor didn't answer.
   */
  SensirionI2CScd4x: {
    header: 'SensirionI2CScd4x',
    methods: {
      begin: sig(['object', 'int'], 'void', 1),
      startPeriodicMeasurement: sig([], 'uint'),
      startLowPowerPeriodicMeasurement: sig([], 'uint'),
      stopPeriodicMeasurement: sig([], 'uint'),
      readMeasurement: ref(['uint', 'float', 'float']),
      getDataReadyFlag: ref(['bool']),
      getDataReadyStatus: ref(['uint']),
      getSerialNumber: ref(['uint', 'uint', 'uint']),
      setTemperatureOffset: sig(['float'], 'uint'),
      getTemperatureOffset: ref(['float']),
      setSensorAltitude: sig(['uint'], 'uint'),
      getSensorAltitude: ref(['uint']),
      setAmbientPressure: sig(['uint'], 'uint'),
      setAutomaticSelfCalibration: sig(['uint'], 'uint'),
      getAutomaticSelfCalibration: ref(['uint']),
      performSelfTest: ref(['uint']),
      performFactoryReset: sig([], 'uint'),
      reinit: sig([], 'uint'),
    },
  },
};
