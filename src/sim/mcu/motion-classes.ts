import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { Num, Scalar, ValueType } from './types';

/**
 * The motion and position sensor libraries' headers and classes (#239,
 * ADR-0108): `Adafruit_MPU6050.h`, jrowberg's `MPU6050.h` (with
 * `I2Cdev.h`), `Adafruit_ADXL345_U.h`, `QMC5883LCompass.h` and
 * `Adafruit_VL53L0X.h`, with the real libraries' method names, defaults and
 * constants, and the Adafruit unified sensor's `sensors_event_t` from
 * `Adafruit_Sensor.h`. The board side is `src/sim/motion-libraries.ts`.
 *
 * `sensors_event_t` and `VL53L0X_RangingMeasurementData_t` are structs in
 * C; here they are library objects with fields read through the host
 * (`a.acceleration.x`, `measure.RangeMilliMeter`), filled in by the call
 * that takes their address (`mpu.getEvent(&a, &g, &temp)`).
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
const num = (value: number, type: Num) => ({ value, type });

/** The fields of a `sensors_event_t`, as `a.acceleration.x` reaches them. */
const EVENT_FIELDS: Readonly<Record<string, ValueType>> = {
  version: 'long',
  sensor_id: 'long',
  type: 'long',
  timestamp: 'long',
  temperature: 'float',
  distance: 'float',
  light: 'float',
  pressure: 'float',
  relative_humidity: 'float',
  ...Object.fromEntries(
    ['acceleration', 'gyro', 'magnetic', 'orientation'].flatMap((v) =>
      ['x', 'y', 'z', 'roll', 'pitch', 'heading'].map((c) => [`${v}.${c}`, 'float' as const]),
    ),
  ),
};

/** The fields of a `VL53L0X_RangingMeasurementData_t`. */
const RANGING_FIELDS: Readonly<Record<string, ValueType>> = {
  TimeStamp: 'ulong',
  MeasurementTimeUsec: 'ulong',
  RangeMilliMeter: 'uint',
  RangeDMaxMilliMeter: 'uint',
  SignalRateRtnMegaCps: 'float',
  AmbientRateRtnMegaCps: 'float',
  EffectiveSpadRtnCount: 'uint',
  ZoneId: 'byte',
  RangeFractionalPart: 'byte',
  RangeStatus: 'byte',
};

export const MOTION_SENSOR_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  Adafruit_Sensor: {
    constants: {
      SENSORS_GRAVITY_EARTH: num(9.80665, 'float'),
      SENSORS_GRAVITY_STANDARD: num(9.80665, 'float'),
      SENSORS_DPS_TO_RADS: num(0.017453293, 'float'),
      SENSORS_RADS_TO_DPS: num(57.29577793, 'float'),
      SENSOR_TYPE_ACCELEROMETER: int(1),
      SENSOR_TYPE_MAGNETIC_FIELD: int(2),
      SENSOR_TYPE_GYROSCOPE: int(4),
      SENSOR_TYPE_AMBIENT_TEMPERATURE: int(13),
    },
  },
  Adafruit_MPU6050: {
    includes: ['Wire', 'Adafruit_Sensor'],
    constants: {
      MPU6050_I2CADDR_DEFAULT: int(0x68),
      MPU6050_DEVICE_ID: int(0x68),
      MPU6050_RANGE_2_G: int(0),
      MPU6050_RANGE_4_G: int(1),
      MPU6050_RANGE_8_G: int(2),
      MPU6050_RANGE_16_G: int(3),
      MPU6050_RANGE_250_DEG: int(0),
      MPU6050_RANGE_500_DEG: int(1),
      MPU6050_RANGE_1000_DEG: int(2),
      MPU6050_RANGE_2000_DEG: int(3),
      MPU6050_BAND_260_HZ: int(0),
      MPU6050_BAND_184_HZ: int(1),
      MPU6050_BAND_94_HZ: int(2),
      MPU6050_BAND_44_HZ: int(3),
      MPU6050_BAND_21_HZ: int(4),
      MPU6050_BAND_10_HZ: int(5),
      MPU6050_BAND_5_HZ: int(6),
      MPU6050_HIGHPASS_DISABLE: int(0),
      MPU6050_HIGHPASS_5_HZ: int(1),
      MPU6050_HIGHPASS_2_5_HZ: int(2),
      MPU6050_HIGHPASS_1_25_HZ: int(3),
      MPU6050_HIGHPASS_0_63_HZ: int(4),
      MPU6050_HIGHPASS_HOLD: int(7),
    },
  },
  I2Cdev: { includes: ['Wire'] },
  MPU6050: {
    includes: ['I2Cdev', 'Wire'],
    constants: {
      MPU6050_ADDRESS_AD0_LOW: int(0x68),
      MPU6050_ADDRESS_AD0_HIGH: int(0x69),
      MPU6050_DEFAULT_ADDRESS: int(0x68),
      MPU6050_ACCEL_FS_2: int(0),
      MPU6050_ACCEL_FS_4: int(1),
      MPU6050_ACCEL_FS_8: int(2),
      MPU6050_ACCEL_FS_16: int(3),
      MPU6050_GYRO_FS_250: int(0),
      MPU6050_GYRO_FS_500: int(1),
      MPU6050_GYRO_FS_1000: int(2),
      MPU6050_GYRO_FS_2000: int(3),
      MPU6050_DLPF_BW_256: int(0),
      MPU6050_DLPF_BW_188: int(1),
      MPU6050_DLPF_BW_98: int(2),
      MPU6050_DLPF_BW_42: int(3),
      MPU6050_DLPF_BW_20: int(4),
      MPU6050_DLPF_BW_10: int(5),
      MPU6050_DLPF_BW_5: int(6),
    },
  },
  Adafruit_ADXL345_U: {
    includes: ['Wire', 'Adafruit_Sensor'],
    constants: {
      ADXL345_DEFAULT_ADDRESS: int(0x53),
      ADXL345_MG2G_MULTIPLIER: num(0.004, 'float'),
      ADXL345_RANGE_16_G: int(0b11),
      ADXL345_RANGE_8_G: int(0b10),
      ADXL345_RANGE_4_G: int(0b01),
      ADXL345_RANGE_2_G: int(0b00),
      ADXL345_DATARATE_3200_HZ: int(0b1111),
      ADXL345_DATARATE_1600_HZ: int(0b1110),
      ADXL345_DATARATE_800_HZ: int(0b1101),
      ADXL345_DATARATE_400_HZ: int(0b1100),
      ADXL345_DATARATE_200_HZ: int(0b1011),
      ADXL345_DATARATE_100_HZ: int(0b1010),
      ADXL345_DATARATE_50_HZ: int(0b1001),
      ADXL345_DATARATE_25_HZ: int(0b1000),
      ADXL345_DATARATE_12_5_HZ: int(0b0111),
      ADXL345_DATARATE_6_25HZ: int(0b0110),
      ADXL345_DATARATE_3_13_HZ: int(0b0101),
      ADXL345_DATARATE_1_56_HZ: int(0b0100),
      ADXL345_DATARATE_0_78_HZ: int(0b0011),
      ADXL345_DATARATE_0_39_HZ: int(0b0010),
      ADXL345_DATARATE_0_20_HZ: int(0b0001),
      ADXL345_DATARATE_0_10_HZ: int(0b0000),
      ADXL345_REG_DEVID: int(0x00),
      ADXL345_REG_THRESH_TAP: int(0x1d),
      ADXL345_REG_OFSX: int(0x1e),
      ADXL345_REG_OFSY: int(0x1f),
      ADXL345_REG_OFSZ: int(0x20),
      ADXL345_REG_DUR: int(0x21),
      ADXL345_REG_LATENT: int(0x22),
      ADXL345_REG_WINDOW: int(0x23),
      ADXL345_REG_THRESH_ACT: int(0x24),
      ADXL345_REG_THRESH_INACT: int(0x25),
      ADXL345_REG_TIME_INACT: int(0x26),
      ADXL345_REG_ACT_INACT_CTL: int(0x27),
      ADXL345_REG_THRESH_FF: int(0x28),
      ADXL345_REG_TIME_FF: int(0x29),
      ADXL345_REG_TAP_AXES: int(0x2a),
      ADXL345_REG_ACT_TAP_STATUS: int(0x2b),
      ADXL345_REG_BW_RATE: int(0x2c),
      ADXL345_REG_POWER_CTL: int(0x2d),
      ADXL345_REG_INT_ENABLE: int(0x2e),
      ADXL345_REG_INT_MAP: int(0x2f),
      ADXL345_REG_INT_SOURCE: int(0x30),
      ADXL345_REG_DATA_FORMAT: int(0x31),
      ADXL345_REG_DATAX0: int(0x32),
      ADXL345_REG_DATAX1: int(0x33),
      ADXL345_REG_DATAY0: int(0x34),
      ADXL345_REG_DATAY1: int(0x35),
      ADXL345_REG_DATAZ0: int(0x36),
      ADXL345_REG_DATAZ1: int(0x37),
      ADXL345_REG_FIFO_CTL: int(0x38),
      ADXL345_REG_FIFO_STATUS: int(0x39),
    },
  },
  QMC5883LCompass: { includes: ['Wire'] },
  Adafruit_VL53L0X: {
    includes: ['Wire'],
    constants: {
      VL53L0X_I2C_ADDR: int(0x29),
      VL53L0X_ERROR_NONE: int(0),
      VL53L0X_ERROR_CONTROL_INTERFACE: int(-20),
      'Adafruit_VL53L0X::VL53L0X_SENSE_DEFAULT': int(0),
      'Adafruit_VL53L0X::VL53L0X_SENSE_LONG_RANGE': int(1),
      'Adafruit_VL53L0X::VL53L0X_SENSE_HIGH_SPEED': int(2),
      'Adafruit_VL53L0X::VL53L0X_SENSE_HIGH_ACCURACY': int(3),
    },
  },
};

const XYZ: readonly Scalar[] = ['int', 'int', 'int'];

export const MOTION_SENSOR_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** A unified sensor event (Adafruit_Sensor): `sensors_event_t a, g, temp;`. */
  sensors_event_t: { header: 'Adafruit_Sensor', methods: {}, properties: EVENT_FIELDS },
  /** An MPU6050 (Adafruit_MPU6050): `Adafruit_MPU6050 mpu;` then `mpu.begin()`. */
  Adafruit_MPU6050: {
    header: 'Adafruit_MPU6050',
    methods: {
      begin: sig(['int', 'object', 'long'], 'bool', 0),
      reset: sig([]),
      getEvent: sig(['object', 'object', 'object'], 'bool'),
      setAccelerometerRange: sig(['int']),
      getAccelerometerRange: sig([], 'int'),
      setGyroRange: sig(['int']),
      getGyroRange: sig([], 'int'),
      setFilterBandwidth: sig(['int']),
      getFilterBandwidth: sig([], 'int'),
      setSampleRateDivisor: sig(['byte']),
      getSampleRateDivisor: sig([], 'byte'),
      setHighPassFilter: sig(['int']),
      getHighPassFilter: sig([], 'int'),
      setMotionDetectionThreshold: sig(['byte']),
      setMotionDetectionDuration: sig(['byte']),
      setInterruptPinLatch: sig(['bool']),
      setInterruptPinPolarity: sig(['bool']),
      setMotionInterrupt: sig(['bool']),
      getMotionInterruptStatus: sig([], 'bool'),
      enableSleep: sig(['bool'], 'bool'),
    },
  },
  /** An MPU6050 by jrowberg's I2Cdevlib: `MPU6050 mpu;` then `mpu.initialize()`. */
  MPU6050: {
    header: 'MPU6050',
    ctor: sig(['int'], 'void', 0),
    methods: {
      initialize: sig([]),
      testConnection: sig([], 'bool'),
      getDeviceID: sig([], 'byte'),
      getMotion6: sig([], 'void', undefined, ['int', 'int', 'int', 'int', 'int', 'int']),
      getAcceleration: sig([], 'void', undefined, XYZ),
      getRotation: sig([], 'void', undefined, XYZ),
      getAccelerationX: sig([], 'int'),
      getAccelerationY: sig([], 'int'),
      getAccelerationZ: sig([], 'int'),
      getRotationX: sig([], 'int'),
      getRotationY: sig([], 'int'),
      getRotationZ: sig([], 'int'),
      getTemperature: sig([], 'int'),
      setFullScaleAccelRange: sig(['byte']),
      getFullScaleAccelRange: sig([], 'byte'),
      setFullScaleGyroRange: sig(['byte']),
      getFullScaleGyroRange: sig([], 'byte'),
      setDLPFMode: sig(['byte']),
      setSleepEnabled: sig(['bool']),
      getSleepEnabled: sig([], 'bool'),
    },
  },
  /**
   * An ADXL345 (Adafruit_ADXL345_U):
   * `Adafruit_ADXL345_Unified accel = Adafruit_ADXL345_Unified(12345);`, or
   * on software SPI `Adafruit_ADXL345_Unified(clock, miso, mosi, cs, id)`.
   */
  Adafruit_ADXL345_Unified: {
    header: 'Adafruit_ADXL345_U',
    ctor: [sig(['long'], 'void', 0), sig(['byte', 'byte', 'byte', 'byte', 'long'], 'void', 4)],
    methods: {
      begin: sig(['byte'], 'bool', 0),
      setRange: sig(['int']),
      getRange: sig([], 'int'),
      setDataRate: sig(['int']),
      getDataRate: sig([], 'int'),
      getEvent: sig(['object'], 'bool'),
      getX: sig([], 'int'),
      getY: sig([], 'int'),
      getZ: sig([], 'int'),
      getDeviceID: sig([], 'byte'),
      writeRegister: sig(['byte', 'byte']),
      readRegister: sig(['byte'], 'byte'),
      read16: sig(['byte'], 'int'),
    },
  },
  /** A QMC5883L compass (MPrograms' QMC5883LCompass): `QMC5883LCompass compass;`. */
  QMC5883LCompass: {
    header: 'QMC5883LCompass',
    methods: {
      init: sig([]),
      setADDR: sig(['byte']),
      setMode: sig(['byte', 'byte', 'byte', 'byte']),
      setReset: sig([]),
      setSmoothing: sig(['byte', 'bool']),
      setCalibration: sig(['int', 'int', 'int', 'int', 'int', 'int']),
      setCalibrationOffsets: sig(['float', 'float', 'float']),
      setCalibrationScales: sig(['float', 'float', 'float']),
      getCalibrationOffset: sig(['byte'], 'float'),
      getCalibrationScale: sig(['byte'], 'float'),
      clearCalibration: sig([]),
      setMagneticDeclination: sig(['int', 'byte']),
      read: sig([]),
      getX: sig([], 'int'),
      getY: sig([], 'int'),
      getZ: sig([], 'int'),
      getAzimuth: sig([], 'int'),
      getBearing: sig(['int'], 'byte'),
      getDirection: sig(['array', 'int']),
    },
  },
  /** A VL53L0X ranging result: `VL53L0X_RangingMeasurementData_t measure;`. */
  VL53L0X_RangingMeasurementData_t: {
    header: 'Adafruit_VL53L0X',
    methods: {},
    properties: RANGING_FIELDS,
  },
  /** A VL53L0X (Adafruit_VL53L0X): `Adafruit_VL53L0X lox = Adafruit_VL53L0X();`. */
  Adafruit_VL53L0X: {
    header: 'Adafruit_VL53L0X',
    methods: {
      begin: sig(['byte', 'bool', 'object', 'int'], 'bool', 0),
      setAddress: sig(['byte'], 'bool'),
      getAddress: sig([], 'byte'),
      rangingTest: sig(['object', 'bool'], 'int', 1),
      getSingleRangingMeasurement: sig(['object', 'bool'], 'int', 1),
      readRange: sig([], 'uint'),
      readRangeStatus: sig([], 'byte'),
      startRange: sig([], 'bool'),
      isRangeComplete: sig([], 'bool'),
      waitRangeComplete: sig([], 'bool'),
      readRangeResult: sig([], 'uint'),
      startRangeContinuous: sig(['uint'], 'bool', 0),
      stopRangeContinuous: sig([]),
      configSensor: sig(['int'], 'bool'),
      setMeasurementTimingBudgetMicroSeconds: sig(['ulong'], 'bool'),
      getMeasurementTimingBudgetMicroSeconds: sig([], 'ulong'),
      timeoutOccurred: sig([], 'bool'),
    },
  },
};
