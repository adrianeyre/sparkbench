import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The #283 sensors' libraries: `Adafruit_Fingerprint.h` (the optical
 * fingerprint reader), `I2S.h` (the Arduino I2S library, as the ESP32 and
 * SAMD cores have it: one `I2S` object) and `Arduino_OV767X.h` (the OV7670
 * camera, one `Camera` object), with the real libraries' method names and
 * constants. The board side is `src/sim/more-sensor-libraries.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => (min === undefined ? { args, returns } : { args, returns, min });

const int = (value: number) => ({ value, type: 'int' as const });

export const MORE_SENSOR_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  Adafruit_Fingerprint: {
    includes: ['SoftwareSerial'],
    constants: {
      FINGERPRINT_OK: int(0x00),
      FINGERPRINT_PACKETRECIEVEERR: int(0x01),
      FINGERPRINT_NOFINGER: int(0x02),
      FINGERPRINT_IMAGEFAIL: int(0x03),
      FINGERPRINT_IMAGEMESS: int(0x06),
      FINGERPRINT_FEATUREFAIL: int(0x07),
      FINGERPRINT_NOMATCH: int(0x08),
      FINGERPRINT_NOTFOUND: int(0x09),
      FINGERPRINT_ENROLLMISMATCH: int(0x0a),
      FINGERPRINT_BADLOCATION: int(0x0b),
      FINGERPRINT_DBREADFAIL: int(0x0c),
      FINGERPRINT_UPLOADFEATUREFAIL: int(0x0d),
      FINGERPRINT_PACKETRESPONSEFAIL: int(0x0e),
      FINGERPRINT_TIMEOUT: int(0xff),
      FINGERPRINT_BADPACKET: int(0xfe),
      FINGERPRINT_INVALIDIMAGE: int(0x15),
      FINGERPRINT_FLASHERR: int(0x18),
      FINGERPRINT_LED_BREATHING: int(0x01),
      FINGERPRINT_LED_FLASHING: int(0x02),
      FINGERPRINT_LED_ON: int(0x03),
      FINGERPRINT_LED_OFF: int(0x04),
      FINGERPRINT_LED_RED: int(0x01),
      FINGERPRINT_LED_BLUE: int(0x02),
      FINGERPRINT_LED_PURPLE: int(0x03),
    },
  },
  I2S: {
    constants: {
      I2S_PHILIPS_MODE: int(0),
      I2S_RIGHT_JUSTIFIED_MODE: int(1),
      I2S_LEFT_JUSTIFIED_MODE: int(2),
      // The ESP32 core's default Pins.
      PIN_I2S_SCK: int(14),
      PIN_I2S_FS: int(25),
      PIN_I2S_SD: int(26),
      PIN_I2S_SD_OUT: int(26),
      PIN_I2S_SD_IN: int(35),
    },
    objects: { I2S: 'I2SLegacyClass' },
  },
  Arduino_OV767X: {
    includes: ['Wire'],
    constants: {
      // Resolutions.
      VGA: int(0),
      CIF: int(1),
      QVGA: int(2),
      QCIF: int(3),
      QQVGA: int(4),
      // Pixel formats.
      YUV422: int(0),
      RGB444: int(1),
      RGB565: int(2),
      GRAYSCALE: int(4),
      // Camera models.
      OV7670: int(0),
      OV7675: int(1),
    },
    objects: { Camera: 'OV767X' },
  },
};

export const MORE_SENSOR_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /**
   * An optical fingerprint reader (Adafruit_Fingerprint) on a serial port:
   * `Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);`, then
   * `finger.begin(57600)`. Search results are in `finger.fingerID` and
   * `finger.confidence`.
   */
  Adafruit_Fingerprint: {
    header: 'Adafruit_Fingerprint',
    ctor: sig(['object', 'ulong'], 'void', 1),
    methods: {
      begin: sig(['ulong']),
      verifyPassword: sig([], 'bool'),
      getParameters: sig([], 'byte'),
      getImage: sig([], 'byte'),
      image2Tz: sig(['int'], 'byte', 0),
      createModel: sig([], 'byte'),
      storeModel: sig(['int'], 'byte'),
      loadModel: sig(['int'], 'byte'),
      deleteModel: sig(['int'], 'byte'),
      emptyDatabase: sig([], 'byte'),
      fingerSearch: sig(['int'], 'byte', 0),
      fingerFastSearch: sig([], 'byte'),
      getTemplateCount: sig([], 'byte'),
      LEDcontrol: [sig(['bool'], 'byte'), sig(['int', 'int', 'int', 'int'], 'byte', 3)],
    },
    properties: {
      fingerID: 'uint',
      confidence: 'uint',
      templateCount: 'uint',
      capacity: 'uint',
      status_reg: 'uint',
      system_id: 'uint',
      security_level: 'uint',
      device_addr: 'ulong',
      packet_len: 'uint',
      baud_rate: 'uint',
    },
  },
  /**
   * The I2S port (`I2S` object, `I2S.h`): `I2S.begin(I2S_PHILIPS_MODE, 16000, 32)`,
   * then `I2S.read()`. Named apart from #287's `I2SClass` (`ESP_I2S.h`).
   */
  I2SLegacyClass: {
    header: 'I2S',
    methods: {
      begin: sig(['int', 'long', 'int'], 'int', 2),
      end: sig([]),
      available: sig([], 'int'),
      read: [sig([], 'long'), sig(['array', 'int'], 'int')],
      write: [sig(['long'], 'int'), sig(['array', 'int'], 'int')],
      flush: sig([]),
      setSckPin: sig(['int'], 'int'),
      setFsPin: sig(['int'], 'int'),
      setDataPin: sig(['int'], 'int'),
      setDataInPin: sig(['int'], 'int'),
      setDataOutPin: sig(['int'], 'int'),
      setAllPins: sig(['int', 'int', 'int', 'int', 'int'], 'int'),
    },
  },
  /** The OV7670 camera (`Camera` object): `Camera.begin(QQVGA, GRAYSCALE, 1)`, then `Camera.readFrame(pixels)`. */
  OV767X: {
    header: 'Arduino_OV767X',
    methods: {
      begin: sig(['int', 'int', 'int'], 'int'),
      end: sig([]),
      width: sig([], 'int'),
      height: sig([], 'int'),
      bitsPerPixel: sig([], 'int'),
      bytesPerPixel: sig([], 'int'),
      readFrame: sig(['array'], 'int'),
      testPattern: sig([]),
      noTestPattern: sig([]),
      setPins: sig(['int', 'int', 'int', 'int', 'array']),
      setFrameRate: sig(['int']),
      setSaturation: sig(['int']),
      setHue: sig(['int']),
      setBrightness: sig(['int']),
      setContrast: sig(['int']),
      setGain: sig(['int']),
      autoGain: sig([]),
      setExposure: sig(['int']),
      autoExposure: sig([]),
      horizontalFlip: sig([]),
      noHorizontalFlip: sig([]),
      verticalFlip: sig([]),
      noVerticalFlip: sig([]),
    },
  },
};
