import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { Scalar, ValueType } from './types';

/**
 * The #282 sensor libraries' headers and classes, with the real libraries'
 * method names, defaults and constants:
 *
 * - `Adafruit_TSL2561_U.h` (`Adafruit_TSL2561_Unified`), `Adafruit_VEML7700.h`
 *   and `Adafruit_AS7341.h` for light;
 * - hideakitai's `MPU9250.h`, `Adafruit_BNO055.h` and `RevEng_PAJ7620.h`
 *   for motion and gestures;
 * - Bud Ryerson's `TFLI2C.h` for the TF-Luna on I2C;
 * - Rob Tillaart's `INA226.h`.
 *
 * Each reading the libraries put in a `sensors_event_t` (`event.light`,
 * `event.orientation.x`) is a field read through the host, as for #239.
 * The board side is `src/sim/precision-sensor-libraries.ts`.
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

/** A method whose C++ reference out-parameters come first (`getData(tfDist, tfAddr)`). */
const refs = (out: readonly Scalar[], args: readonly ArgType[], returns: ValueType = 'bool') => ({
  ...sig(args, returns, undefined, out),
  reference: true,
});

const int = (value: number) => ({ value, type: 'int' as const });
const float = (value: number) => ({ value, type: 'float' as const });

/** The 12 AS7341 channels, as `as7341_color_channel_t` numbers them. */
const AS7341_CHANNEL_NAMES = [
  'AS7341_CHANNEL_415nm_F1',
  'AS7341_CHANNEL_445nm_F2',
  'AS7341_CHANNEL_480nm_F3',
  'AS7341_CHANNEL_515nm_F4',
  'AS7341_CHANNEL_CLEAR_0',
  'AS7341_CHANNEL_NIR_0',
  'AS7341_CHANNEL_555nm_F5',
  'AS7341_CHANNEL_590nm_F6',
  'AS7341_CHANNEL_630nm_F7',
  'AS7341_CHANNEL_680nm_F8',
  'AS7341_CHANNEL_CLEAR',
  'AS7341_CHANNEL_NIR',
] as const;

/** RevEng_PAJ7620's `Gesture` values. */
export const PAJ7620_GESTURE_NAMES = [
  'GES_NONE',
  'GES_UP',
  'GES_DOWN',
  'GES_LEFT',
  'GES_RIGHT',
  'GES_FORWARD',
  'GES_BACKWARD',
  'GES_CLOCKWISE',
  'GES_ANTICLOCKWISE',
  'GES_WAVE',
] as const;

export const PRECISION_SENSOR_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  Adafruit_TSL2561_U: {
    includes: ['Wire', 'Adafruit_Sensor'],
    constants: {
      TSL2561_ADDR_LOW: int(0x29),
      TSL2561_ADDR_FLOAT: int(0x39),
      TSL2561_ADDR_HIGH: int(0x49),
      TSL2561_INTEGRATIONTIME_13MS: int(0),
      TSL2561_INTEGRATIONTIME_101MS: int(1),
      TSL2561_INTEGRATIONTIME_402MS: int(2),
      TSL2561_GAIN_1X: int(0x00),
      TSL2561_GAIN_16X: int(0x10),
    },
  },
  Adafruit_VEML7700: {
    includes: ['Wire'],
    constants: {
      VEML7700_I2CADDR_DEFAULT: int(0x10),
      VEML7700_GAIN_1: int(0x00),
      VEML7700_GAIN_2: int(0x01),
      VEML7700_GAIN_1_8: int(0x02),
      VEML7700_GAIN_1_4: int(0x03),
      VEML7700_IT_100MS: int(0x00),
      VEML7700_IT_200MS: int(0x01),
      VEML7700_IT_400MS: int(0x02),
      VEML7700_IT_800MS: int(0x03),
      VEML7700_IT_50MS: int(0x08),
      VEML7700_IT_25MS: int(0x0c),
      VEML7700_PERS_1: int(0),
      VEML7700_PERS_2: int(1),
      VEML7700_PERS_4: int(2),
      VEML7700_PERS_8: int(3),
      VEML7700_POWERSAVE_MODE1: int(0),
      VEML7700_POWERSAVE_MODE2: int(1),
      VEML7700_POWERSAVE_MODE3: int(2),
      VEML7700_POWERSAVE_MODE4: int(3),
      VEML7700_INTERRUPT_HIGH: int(0x4000),
      VEML7700_INTERRUPT_LOW: int(0x8000),
      VEML_LUX_NORMAL: int(0),
      VEML_LUX_CORRECTED: int(1),
      VEML_LUX_AUTO: int(2),
      VEML_LUX_NORMAL_NOWAIT: int(3),
      VEML_LUX_CORRECTED_NOWAIT: int(4),
    },
  },
  Adafruit_AS7341: {
    includes: ['Wire'],
    constants: {
      AS7341_I2CADDR_DEFAULT: int(0x39),
      AS7341_CHIP_ID: int(0x09),
      ...Object.fromEntries(
        ['0_5X', '1X', '2X', '4X', '8X', '16X', '32X', '64X', '128X', '256X', '512X'].map(
          (g, i) => [`AS7341_GAIN_${g}`, int(i)],
        ),
      ),
      ...Object.fromEntries(AS7341_CHANNEL_NAMES.map((n, i) => [n, int(i)])),
    },
  },
  MPU9250: {
    includes: ['Wire'],
    constants: {
      MPU9250_DEFAULT_ADDRESS: int(0x68),
      AK8963_ADDRESS: int(0x0c),
    },
  },
  Adafruit_BNO055: {
    includes: ['Wire', 'Adafruit_Sensor'],
    constants: {
      BNO055_ADDRESS_A: int(0x28),
      BNO055_ADDRESS_B: int(0x29),
      BNO055_ID: int(0xa0),
      OPERATION_MODE_CONFIG: int(0x00),
      OPERATION_MODE_ACCONLY: int(0x01),
      OPERATION_MODE_MAGONLY: int(0x02),
      OPERATION_MODE_GYRONLY: int(0x03),
      OPERATION_MODE_ACCMAG: int(0x04),
      OPERATION_MODE_ACCGYRO: int(0x05),
      OPERATION_MODE_MAGGYRO: int(0x06),
      OPERATION_MODE_AMG: int(0x07),
      OPERATION_MODE_IMUPLUS: int(0x08),
      OPERATION_MODE_COMPASS: int(0x09),
      OPERATION_MODE_M4G: int(0x0a),
      OPERATION_MODE_NDOF_FMC_OFF: int(0x0b),
      OPERATION_MODE_NDOF: int(0x0c),
      'Adafruit_BNO055::VECTOR_ACCELEROMETER': int(0x08),
      'Adafruit_BNO055::VECTOR_MAGNETOMETER': int(0x0e),
      'Adafruit_BNO055::VECTOR_GYROSCOPE': int(0x14),
      'Adafruit_BNO055::VECTOR_EULER': int(0x1a),
      'Adafruit_BNO055::VECTOR_LINEARACCEL': int(0x28),
      'Adafruit_BNO055::VECTOR_GRAVITY': int(0x2e),
    },
  },
  RevEng_PAJ7620: {
    includes: ['Wire'],
    constants: Object.fromEntries(PAJ7620_GESTURE_NAMES.map((n, i) => [n, int(i)])),
  },
  TFLI2C: {
    includes: ['Wire'],
    constants: {
      TFL_DEF_ADR: int(0x10),
      TFL_DEF_FPS: int(100),
      TFL_READY: int(0),
      TFL_WEAK: int(6),
    },
  },
  INA226: {
    includes: ['Wire'],
    constants: {
      INA226_AVERAGE_1: int(0),
      INA226_AVERAGE_4: int(1),
      INA226_AVERAGE_16: int(2),
      INA226_AVERAGE_64: int(3),
      INA226_AVERAGE_128: int(4),
      INA226_AVERAGE_256: int(5),
      INA226_AVERAGE_512: int(6),
      INA226_AVERAGE_1024: int(7),
      INA226_SHUNT_OVER_VOLTAGE: int(0x8000),
      INA226_SHUNT_UNDER_VOLTAGE: int(0x4000),
      INA226_BUS_OVER_VOLTAGE: int(0x2000),
      INA226_BUS_UNDER_VOLTAGE: int(0x1000),
      INA226_POWER_OVER_LIMIT: int(0x0800),
      INA226_CONVERSION_READY: int(0x0400),
      INA226_ALERT_FUNCTION_FLAG: int(0x0010),
      INA226_CONVERSION_READY_FLAG: int(0x0008),
      INA226_ALERT_POLARITY_FLAG: int(0x0002),
      INA226_ALERT_LATCH_ENABLE_FLAG: int(0x0001),
      INA226_ERR_NONE: int(0),
      INA226_ERR_SHUNTVOLTAGE_HIGH: int(0x8000),
      INA226_ERR_MAXCURRENT_LOW: int(0x8001),
      INA226_ERR_SHUNT_LOW: int(0x8002),
      INA226_MINIMAL_SHUNT: float(0.001),
    },
  },
};

const U2: readonly Scalar[] = ['uint', 'uint'];

export const PRECISION_SENSOR_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /**
   * A TSL2561 (Adafruit_TSL2561_Unified): `Adafruit_TSL2561_Unified tsl =
   * Adafruit_TSL2561_Unified(TSL2561_ADDR_FLOAT, 12345);`, then
   * `tsl.getEvent(&event)` and `event.light`.
   */
  Adafruit_TSL2561_Unified: {
    header: 'Adafruit_TSL2561_U',
    ctor: sig(['int', 'long'], 'void', 1),
    methods: {
      begin: sig(['object'], 'bool', 0),
      init: sig([], 'bool'),
      enable: sig([]),
      disable: sig([]),
      enableAutoRange: sig(['bool']),
      setIntegrationTime: sig(['int']),
      setGain: sig(['int']),
      getLuminosity: sig([], 'void', undefined, U2),
      calculateLux: sig(['uint', 'uint'], 'ulong'),
      getEvent: sig(['object'], 'bool'),
      setInterruptControl: sig(['int', 'int']),
      setInterruptThreshold: sig(['uint', 'uint']),
      clearLevelInterrupt: sig([]),
    },
  },
  /** A VEML7700 (Adafruit_VEML7700): `veml.begin()`, then `veml.readLux()`. */
  Adafruit_VEML7700: {
    header: 'Adafruit_VEML7700',
    methods: {
      begin: sig(['object'], 'bool', 0),
      enable: sig(['bool']),
      enabled: sig([], 'bool'),
      setGain: sig(['int']),
      getGain: sig([], 'int'),
      setIntegrationTime: sig(['int', 'bool'], 'void', 1),
      getIntegrationTime: sig([], 'int'),
      getIntegrationTimeValue: sig([], 'int'),
      setPersistence: sig(['int']),
      getPersistence: sig([], 'int'),
      powerSaveEnable: sig(['bool']),
      powerSaveEnabled: sig([], 'bool'),
      setPowerSaveMode: sig(['int']),
      getPowerSaveMode: sig([], 'int'),
      interruptEnable: sig(['bool']),
      interruptEnabled: sig([], 'bool'),
      setLowThreshold: sig(['uint']),
      getLowThreshold: sig([], 'uint'),
      setHighThreshold: sig(['uint']),
      getHighThreshold: sig([], 'uint'),
      interruptStatus: sig([], 'uint'),
      readLux: sig(['int'], 'float', 0),
      readALS: sig(['bool'], 'uint', 0),
      readWhite: sig(['bool'], 'uint', 0),
      getResolution: sig([], 'float'),
    },
  },
  /** An AS7341 (Adafruit_AS7341): `as7341.readAllChannels()`, then `as7341.getChannel(AS7341_CHANNEL_415nm_F1)`. */
  Adafruit_AS7341: {
    header: 'Adafruit_AS7341',
    methods: {
      begin: sig(['int', 'object', 'long'], 'bool', 0),
      setATIME: sig(['byte'], 'bool'),
      getATIME: sig([], 'byte'),
      setASTEP: sig(['uint'], 'bool'),
      getASTEP: sig([], 'uint'),
      setGain: sig(['int'], 'bool'),
      getGain: sig([], 'int'),
      getTINT: sig([], 'float'),
      toBasicCounts: sig(['uint'], 'float'),
      readAllChannels: sig([], 'bool'),
      getChannel: sig(['int'], 'uint'),
      startReading: sig([]),
      checkReadingProgress: sig([], 'bool'),
      enableLED: sig(['bool'], 'bool'),
      setLEDCurrent: sig(['uint'], 'bool'),
      getLEDCurrent: sig([], 'uint'),
      powerEnable: sig(['bool']),
      enableSpectralMeasurement: sig(['bool'], 'bool'),
    },
  },
  /** An MPU9250 (hideakitai's MPU9250): `mpu.setup(0x68)`, then `if (mpu.update()) mpu.getYaw()…`. */
  MPU9250: {
    header: 'MPU9250',
    methods: {
      setup: sig(['int', 'object', 'object'], 'bool', 1),
      update: sig([], 'bool'),
      available: sig([], 'bool'),
      isConnected: sig([], 'bool'),
      isConnectedMPU9250: sig([], 'bool'),
      isConnectedAK8963: sig([], 'bool'),
      isSleeping: sig([], 'bool'),
      sleep: sig(['bool']),
      verbose: sig(['bool']),
      calibrateAccelGyro: sig([]),
      calibrateMag: sig([]),
      setMagneticDeclination: sig(['float']),
      selectFilter: sig(['int']),
      setFilterIterations: sig(['int']),
      getRoll: sig([], 'float'),
      getPitch: sig([], 'float'),
      getYaw: sig([], 'float'),
      getEulerX: sig([], 'float'),
      getEulerY: sig([], 'float'),
      getEulerZ: sig([], 'float'),
      getQuaternionX: sig([], 'float'),
      getQuaternionY: sig([], 'float'),
      getQuaternionZ: sig([], 'float'),
      getQuaternionW: sig([], 'float'),
      getAcc: sig(['int'], 'float'),
      getGyro: sig(['int'], 'float'),
      getMag: sig(['int'], 'float'),
      getLinearAcc: sig(['int'], 'float'),
      getAccX: sig([], 'float'),
      getAccY: sig([], 'float'),
      getAccZ: sig([], 'float'),
      getGyroX: sig([], 'float'),
      getGyroY: sig([], 'float'),
      getGyroZ: sig([], 'float'),
      getMagX: sig([], 'float'),
      getMagY: sig([], 'float'),
      getMagZ: sig([], 'float'),
      getLinearAccX: sig([], 'float'),
      getLinearAccY: sig([], 'float'),
      getLinearAccZ: sig([], 'float'),
      getTemperature: sig([], 'float'),
    },
  },
  /**
   * A BNO055 (Adafruit_BNO055): `Adafruit_BNO055 bno = Adafruit_BNO055(55,
   * 0x28, &Wire);`, `bno.begin()`, then `bno.getEvent(&event)` and
   * `event.orientation.x` (heading), `.y` (roll), `.z` (pitch).
   */
  Adafruit_BNO055: {
    header: 'Adafruit_BNO055',
    ctor: sig(['long', 'int', 'object'], 'void', 0),
    methods: {
      begin: sig(['int'], 'bool', 0),
      setMode: sig(['int']),
      getMode: sig([], 'int'),
      setExtCrystalUse: sig(['bool']),
      getEvent: sig(['object', 'int'], 'bool', 1),
      getTemp: sig([], 'int'),
      getCalibration: sig([], 'void', undefined, ['byte', 'byte', 'byte', 'byte']),
      getSystemStatus: sig([], 'void', undefined, ['byte', 'byte', 'byte']),
      isFullyCalibrated: sig([], 'bool'),
      enterSuspendMode: sig([]),
      enterNormalMode: sig([]),
    },
  },
  /** A PAJ7620 (RevEng_PAJ7620): `sensor.begin()`, then `Gesture g = sensor.readGesture();`. */
  RevEng_PAJ7620: {
    header: 'RevEng_PAJ7620',
    methods: {
      begin: sig(['object'], 'bool', 0),
      readGesture: sig([], 'int'),
      clearGesture: sig([]),
      getWaveCount: sig([], 'int'),
      setGestureMode: sig([]),
      enable: sig([]),
      disable: sig([]),
      isInterruptEnabled: sig([], 'bool'),
      setGestureEntryTime: sig(['ulong']),
      setGestureExitTime: sig(['ulong']),
      invertXAxis: sig([]),
      invertYAxis: sig([]),
    },
  },
  /**
   * A TF-Luna on I2C (Bud Ryerson's TFLI2C): `tflI2C.getData(tfDist, tfAddr)`
   * fills `tfDist` (cm), a C++ reference, and returns whether it worked.
   */
  TFLI2C: {
    header: 'TFLI2C',
    methods: {
      getData: [refs(['int'], ['int']), refs(['int', 'int', 'int'], ['int'])],
      Get_Frame_Rate: refs(['uint'], ['int']),
      Get_Time: refs(['uint'], ['int']),
      Soft_Reset: sig(['int'], 'bool'),
      Hard_Reset: sig(['int'], 'bool'),
      Save_Settings: sig(['int'], 'bool'),
      Set_I2C_Addr: sig(['int', 'int'], 'bool'),
      Set_Enable: sig(['int'], 'bool'),
      Set_Disable: sig(['int'], 'bool'),
      Set_Cont_Mode: sig(['int'], 'bool'),
      Set_Trig_Mode: sig(['int'], 'bool'),
      Set_Trigger: sig(['int'], 'bool'),
      printStatus: sig([]),
    },
  },
  /** An INA226 (Rob Tillaart's INA226): `INA226 INA(0x40);`, `INA.setMaxCurrentShunt(1, 0.1)`. */
  INA226: {
    header: 'INA226',
    ctor: sig(['int', 'object'], 'void', 1),
    methods: {
      begin: sig([], 'bool'),
      isConnected: sig([], 'bool'),
      getAddress: sig([], 'byte'),
      reset: sig([], 'bool'),
      getBusVoltage: sig([], 'float'),
      getShuntVoltage: sig([], 'float'),
      getCurrent: sig([], 'float'),
      getPower: sig([], 'float'),
      getBusVoltage_mV: sig([], 'float'),
      getShuntVoltage_mV: sig([], 'float'),
      getShuntVoltage_uV: sig([], 'float'),
      getCurrent_mA: sig([], 'float'),
      getCurrent_uA: sig([], 'float'),
      getPower_mW: sig([], 'float'),
      getPower_uW: sig([], 'float'),
      isConversionReady: sig([], 'bool'),
      setMaxCurrentShunt: sig(['float', 'float', 'bool'], 'int', 0),
      isCalibrated: sig([], 'bool'),
      getCurrentLSB: sig([], 'float'),
      getCurrentLSB_mA: sig([], 'float'),
      getShunt: sig([], 'float'),
      getMaxCurrent: sig([], 'float'),
      setAverage: sig(['int'], 'bool'),
      getAverage: sig([], 'int'),
      setMode: sig(['int'], 'bool'),
      getMode: sig([], 'int'),
      shutDown: sig([], 'bool'),
      setModeShuntBusContinuous: sig([], 'bool'),
      setAlertRegister: sig(['uint'], 'bool'),
      getAlertFlag: sig([], 'uint'),
      setAlertLimit: sig(['uint'], 'bool'),
      getAlertLimit: sig([], 'uint'),
      getManufacturerID: sig([], 'uint'),
      getDieID: sig([], 'uint'),
      getRegister: sig(['byte'], 'uint'),
    },
  },
};
