import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { Scalar, ValueType } from './types';

/**
 * The time, location and ID libraries' headers and classes (#241,
 * ADR-0109): Adafruit's `RTClib` (`RTC_DS1307`, `RTC_DS3231`, `DateTime`,
 * `TimeSpan`), Mikal Hart's `TinyGPS++` (`TinyGPSPlus`) and miguelbalboa's
 * `MFRC522`, with the real libraries' method names, defaults and constants.
 * The board side is `src/sim/clock-gps-rfid-libraries.ts`.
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
const byte = (value: number) => ({ value, type: 'byte' as const });

/** Library value types (each a number to the subset). */
export const CLOCK_GPS_RFID_TYPES: Readonly<Record<string, Scalar>> = {
  /** Seconds since 1970 (RTClib's `unixtime()`). */
  DateTime: 'ulong',
  /** A length of time in seconds. */
  TimeSpan: 'long',
  'MFRC522::StatusCode': 'byte',
  'MFRC522::PICC_Type': 'byte',
  'MFRC522::PICC_Command': 'byte',
};

/** `DateTime` and `TimeSpan` methods: the value reaches the host first. */
export const CLOCK_GPS_RFID_VALUE_CLASSES: Readonly<
  Record<string, Readonly<Record<string, MethodSignature>>>
> = {
  DateTime: {
    year: sig([], 'uint'),
    month: sig([], 'byte'),
    day: sig([], 'byte'),
    hour: sig([], 'byte'),
    minute: sig([], 'byte'),
    second: sig([], 'byte'),
    dayOfTheWeek: sig([], 'byte'),
    twelveHour: sig([], 'byte'),
    isPM: sig([], 'bool'),
    unixtime: sig([], 'ulong'),
    secondstime: sig([], 'ulong'),
    isValid: sig([], 'bool'),
    timestamp: sig(['int'], 'String', 0),
  },
  TimeSpan: {
    days: sig([], 'int'),
    hours: sig([], 'byte'),
    minutes: sig([], 'byte'),
    seconds: sig([], 'byte'),
    totalseconds: sig([], 'long'),
  },
};

/** MFRC522's status codes (`MFRC522::STATUS_OK` …). */
export const MFRC522_STATUS = {
  STATUS_OK: 0,
  STATUS_ERROR: 1,
  STATUS_COLLISION: 2,
  STATUS_TIMEOUT: 3,
  STATUS_NO_ROOM: 4,
  STATUS_INTERNAL_ERROR: 5,
  STATUS_INVALID: 6,
  STATUS_CRC_WRONG: 7,
  STATUS_MIFARE_NACK: 0xff,
} as const;

/** MFRC522's card types (`MFRC522::PICC_TYPE_MIFARE_1K` …). */
export const MFRC522_PICC_TYPES = {
  PICC_TYPE_UNKNOWN: 0,
  PICC_TYPE_ISO_14443_4: 1,
  PICC_TYPE_ISO_18092: 2,
  PICC_TYPE_MIFARE_MINI: 3,
  PICC_TYPE_MIFARE_1K: 4,
  PICC_TYPE_MIFARE_4K: 5,
  PICC_TYPE_MIFARE_UL: 6,
  PICC_TYPE_MIFARE_PLUS: 7,
  PICC_TYPE_MIFARE_DESFIRE: 8,
  PICC_TYPE_TNP3XXX: 9,
  PICC_TYPE_NOT_COMPLETE: 0xff,
} as const;

const scoped = (cls: string, entries: Readonly<Record<string, number>>, type: 'int' | 'byte') =>
  Object.fromEntries(
    Object.entries(entries).map(([k, v]) => [`${cls}::${k}`, type === 'int' ? int(v) : byte(v)]),
  );

export const CLOCK_GPS_RFID_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  RTClib: {
    includes: ['Wire'],
    constants: {
      // Square-wave modes: the DS1307's control register values …
      DS1307_OFF: int(0x00),
      DS1307_ON: int(0x80),
      DS1307_SquareWave1HZ: int(0x10),
      DS1307_SquareWave4kHz: int(0x11),
      DS1307_SquareWave8kHz: int(0x12),
      DS1307_SquareWave32kHz: int(0x13),
      // … and the DS3231's (INTCN and RS2:RS1).
      DS3231_OFF: int(0x1c),
      DS3231_SquareWave1Hz: int(0x00),
      DS3231_SquareWave1kHz: int(0x08),
      DS3231_SquareWave4kHz: int(0x10),
      DS3231_SquareWave8kHz: int(0x18),
      // Alarm 1 and 2 modes: the mask bits, and DY/DT.
      DS3231_A1_PerSecond: int(0x0f),
      DS3231_A1_Second: int(0x0e),
      DS3231_A1_Minute: int(0x0c),
      DS3231_A1_Hour: int(0x08),
      DS3231_A1_Date: int(0x00),
      DS3231_A1_Day: int(0x10),
      DS3231_A2_PerMinute: int(0x07),
      DS3231_A2_Minute: int(0x06),
      DS3231_A2_Hour: int(0x04),
      DS3231_A2_Date: int(0x00),
      DS3231_A2_Day: int(0x08),
      'DateTime::TIMESTAMP_FULL': int(0),
      'DateTime::TIMESTAMP_TIME': int(1),
      'DateTime::TIMESTAMP_DATE': int(2),
      SECONDS_PER_DAY: { value: 86_400, type: 'long' },
      SECONDS_FROM_1970_TO_2000: { value: 946_684_800, type: 'ulong' },
    },
    functions: {
      // `DateTime(unixtime)`, `DateTime(y, m, d, hh, mm, ss)`, `DateTime(F(__DATE__), F(__TIME__))`.
      DateTime: [
        sig(['ulong'], 'ulong'),
        sig(['String', 'String'], 'ulong'),
        sig(['int', 'int', 'int', 'int', 'int', 'int'], 'ulong', 3),
      ],
      // `TimeSpan(seconds)`, `TimeSpan(days, hours, minutes, seconds)`.
      TimeSpan: [sig(['long'], 'long'), sig(['int', 'int', 'int', 'int'], 'long', 4)],
    },
  },
  'TinyGPS++': {
    functions: {
      'TinyGPSPlus::distanceBetween': sig(['float', 'float', 'float', 'float'], 'float'),
      'TinyGPSPlus::courseTo': sig(['float', 'float', 'float', 'float'], 'float'),
      'TinyGPSPlus::cardinal': sig(['float'], 'String'),
    },
    constants: {
      GPS_MILES_PER_METER: { value: 0.00062137112, type: 'float' },
      GPS_KMPH_PER_KNOT: { value: 1.852, type: 'float' },
    },
  },
  // The library's newer header name.
  TinyGPSPlus: { includes: ['TinyGPS++'] },
  MFRC522: {
    includes: ['SPI'],
    constants: {
      ...scoped('MFRC522', MFRC522_STATUS, 'byte'),
      ...scoped('MFRC522', MFRC522_PICC_TYPES, 'byte'),
      'MFRC522::PICC_CMD_MF_AUTH_KEY_A': byte(0x60),
      'MFRC522::PICC_CMD_MF_AUTH_KEY_B': byte(0x61),
      'MFRC522::PICC_CMD_MF_READ': byte(0x30),
      'MFRC522::PICC_CMD_MF_WRITE': byte(0xa0),
      'MFRC522::PICC_CMD_REQA': byte(0x26),
      'MFRC522::PICC_CMD_WUPA': byte(0x52),
      'MFRC522::PICC_CMD_HLTA': byte(0x50),
      'MFRC522::MF_KEY_SIZE': byte(6),
      'MFRC522::RxGain_18dB': byte(0x00),
      'MFRC522::RxGain_23dB': byte(0x10),
      'MFRC522::RxGain_33dB': byte(0x40),
      'MFRC522::RxGain_38dB': byte(0x50),
      'MFRC522::RxGain_43dB': byte(0x60),
      'MFRC522::RxGain_48dB': byte(0x70),
      'MFRC522::RxGain_min': byte(0x00),
      'MFRC522::RxGain_avg': byte(0x40),
      'MFRC522::RxGain_max': byte(0x70),
      // A pin argument the real library takes to mean "not wired".
      'MFRC522::UNUSED_PIN': byte(0xff),
    },
  },
};

/** TinyGPSPlus's fields, each read as `gps.location.lat()`, through the host. */
const GPS_FIELDS: Readonly<Record<string, ValueType>> = {
  'location.lat': 'float',
  'location.lng': 'float',
  'location.isValid': 'bool',
  'location.isUpdated': 'bool',
  'location.age': 'ulong',
  'date.year': 'uint',
  'date.month': 'byte',
  'date.day': 'byte',
  'date.value': 'ulong',
  'date.isValid': 'bool',
  'date.isUpdated': 'bool',
  'date.age': 'ulong',
  'time.hour': 'byte',
  'time.minute': 'byte',
  'time.second': 'byte',
  'time.centisecond': 'byte',
  'time.value': 'ulong',
  'time.isValid': 'bool',
  'time.isUpdated': 'bool',
  'time.age': 'ulong',
  'satellites.value': 'ulong',
  'satellites.isValid': 'bool',
  'satellites.isUpdated': 'bool',
  'satellites.age': 'ulong',
  'altitude.meters': 'float',
  'altitude.feet': 'float',
  'altitude.kilometers': 'float',
  'altitude.miles': 'float',
  'altitude.isValid': 'bool',
  'altitude.isUpdated': 'bool',
  'speed.kmph': 'float',
  'speed.mph': 'float',
  'speed.knots': 'float',
  'speed.mps': 'float',
  'speed.isValid': 'bool',
  'speed.isUpdated': 'bool',
  'course.deg': 'float',
  'course.isValid': 'bool',
  'course.isUpdated': 'bool',
  'hdop.hdop': 'float',
  'hdop.value': 'ulong',
  'hdop.isValid': 'bool',
  'hdop.isUpdated': 'bool',
};

/** RTClib's methods both clocks have. */
const RTC_METHODS = {
  begin: sig(['object'], 'bool', 0),
  adjust: sig(['ulong']),
  now: sig([], 'ulong'),
  readSqwPinMode: sig([], 'int'),
  writeSqwPinMode: sig(['int']),
} as const;

export const CLOCK_GPS_RFID_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** A DS1307 (Adafruit's RTClib): `RTC_DS1307 rtc;`. */
  RTC_DS1307: {
    header: 'RTClib',
    methods: {
      ...RTC_METHODS,
      isrunning: sig([], 'bool'),
      readnvram: sig(['byte'], 'byte'),
      writenvram: sig(['byte', 'byte']),
    },
  },
  /** A DS3231 (Adafruit's RTClib): `RTC_DS3231 rtc;`. */
  RTC_DS3231: {
    header: 'RTClib',
    methods: {
      ...RTC_METHODS,
      lostPower: sig([], 'bool'),
      getTemperature: sig([], 'float'),
      setAlarm1: sig(['ulong', 'int'], 'bool'),
      setAlarm2: sig(['ulong', 'int'], 'bool'),
      getAlarm1: sig([], 'ulong'),
      getAlarm2: sig([], 'ulong'),
      disableAlarm: sig(['byte']),
      clearAlarm: sig(['byte']),
      alarmFired: sig(['byte'], 'bool'),
      enable32K: sig([]),
      disable32K: sig([]),
      isEnabled32K: sig([], 'bool'),
    },
  },
  /** A GPS sentence parser (TinyGPS++): `TinyGPSPlus gps;`, fed with `gps.encode(c)`. */
  TinyGPSPlus: {
    header: 'TinyGPS++',
    methods: {
      encode: sig(['char'], 'bool'),
      charsProcessed: sig([], 'ulong'),
      sentencesWithFix: sig([], 'ulong'),
      failedChecksum: sig([], 'ulong'),
      passedChecksum: sig([], 'ulong'),
    },
    properties: GPS_FIELDS,
  },
  /** An RC522 reader (miguelbalboa's MFRC522): `MFRC522 mfrc522(SS_PIN, RST_PIN);`. */
  MFRC522: {
    header: 'MFRC522',
    ctor: [sig([]), sig(['byte']), sig(['byte', 'byte'])],
    methods: {
      PCD_Init: sig([]),
      PCD_Reset: sig([]),
      PCD_AntennaOn: sig([]),
      PCD_AntennaOff: sig([]),
      PCD_GetAntennaGain: sig([], 'byte'),
      PCD_SetAntennaGain: sig(['byte']),
      PCD_PerformSelfTest: sig([], 'bool'),
      PCD_DumpVersionToSerial: sig([]),
      PCD_ReadRegister: sig(['byte'], 'byte'),
      PCD_WriteRegister: sig(['byte', 'byte']),
      PCD_SoftPowerDown: sig([]),
      PCD_SoftPowerUp: sig([]),
      PICC_IsNewCardPresent: sig([], 'bool'),
      PICC_ReadCardSerial: sig([], 'bool'),
      PICC_HaltA: sig([], 'byte'),
      PCD_StopCrypto1: sig([]),
      PICC_GetType: sig(['byte'], 'byte'),
      PICC_GetTypeName: sig(['byte'], 'String'),
      GetStatusCodeName: sig(['byte'], 'String'),
      PICC_DumpToSerial: sig(['object']),
      PICC_DumpDetailsToSerial: sig(['object']),
      PCD_Authenticate: sig(['byte', 'byte', 'object', 'object'], 'byte'),
      MIFARE_Read: sig(['byte', 'array'], 'byte', undefined, ['byte']),
      MIFARE_Write: sig(['byte', 'array', 'byte'], 'byte'),
    },
    // The card the reader last selected (`mfrc522.uid.uidByte[i]`).
    properties: { 'uid.size': 'byte', 'uid.sak': 'byte' },
    indexed: { 'uid.uidByte': { type: 'byte' } },
  },
  /** A MIFARE key, six bytes (`MFRC522::MIFARE_Key key; key.keyByte[i] = 0xFF;`). */
  'MFRC522::MIFARE_Key': {
    header: 'MFRC522',
    methods: {},
    indexed: { keyByte: { type: 'byte', writable: true } },
  },
};
