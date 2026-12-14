import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The radio, serial and MP3 player libraries' headers and classes (#223,
 * #245, #247): `RF24.h` (TMRh20's RF24, for the nRF24L01),
 * `SoftwareSerial.h` and `DFRobotDFPlayerMini.h`, with the real libraries'
 * method names, defaults and constants. The HC-05 needs no library: it is a
 * serial port (`Serial`, `Serial1` or a `SoftwareSerial`). The board side is
 * `src/sim/comms-libraries.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => (min === undefined ? { args, returns } : { args, returns, min });

const int = (value: number) => ({ value, type: 'int' as const });

export const COMMS_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  RF24: {
    includes: ['SPI'],
    constants: {
      // rf24_pa_dbm_e and rf24_datarate_e.
      RF24_PA_MIN: int(0),
      RF24_PA_LOW: int(1),
      RF24_PA_HIGH: int(2),
      RF24_PA_MAX: int(3),
      RF24_1MBPS: int(0),
      RF24_2MBPS: int(1),
      RF24_250KBPS: int(2),
      RF24_CRC_DISABLED: int(0),
      RF24_CRC_8: int(1),
      RF24_CRC_16: int(2),
    },
  },
  // `nRF24L01.h` only names the chip's registers; RF24.h is what Programs use.
  nRF24L01: { includes: ['RF24'] },
  SoftwareSerial: {},
  DFRobotDFPlayerMini: {
    constants: {
      DFPLAYER_EQ_NORMAL: int(0),
      DFPLAYER_EQ_POP: int(1),
      DFPLAYER_EQ_ROCK: int(2),
      DFPLAYER_EQ_JAZZ: int(3),
      DFPLAYER_EQ_CLASSIC: int(4),
      DFPLAYER_EQ_BASS: int(5),
      DFPLAYER_DEVICE_U_DISK: int(1),
      DFPLAYER_DEVICE_SD: int(2),
      DFPLAYER_DEVICE_AUX: int(3),
      DFPLAYER_DEVICE_SLEEP: int(4),
      DFPLAYER_DEVICE_FLASH: int(5),
      // What readType() gives.
      TimeOut: int(0),
      WrongStack: int(1),
      DFPlayerCardInserted: int(2),
      DFPlayerCardRemoved: int(3),
      DFPlayerCardOnline: int(4),
      DFPlayerPlayFinished: int(5),
      DFPlayerError: int(6),
      DFPlayerUSBInserted: int(7),
      DFPlayerUSBRemoved: int(8),
      DFPlayerUSBOnline: int(9),
      DFPlayerCardUSBOnline: int(10),
      DFPlayerFeedBack: int(11),
      // The error codes read() gives after DFPlayerError.
      Busy: int(1),
      Sleeping: int(2),
      SerialWrongStack: int(3),
      CheckSumNotMatch: int(4),
      FileIndexOut: int(5),
      FileMismatch: int(6),
      Advertise: int(7),
    },
  },
};

export const COMMS_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /**
   * TMRh20's RF24 for the nRF24L01 (#245): `RF24 radio(CE, CSN);` on the
   * board's SPI. Addresses are 5-byte arrays (`byte address[5] = {...}`);
   * `write` and `read` take any variable or array by `&name` and its size.
   */
  RF24: {
    header: 'RF24',
    ctor: sig(['int', 'int', 'ulong'], 'void', 2),
    methods: {
      begin: sig([], 'bool'),
      isChipConnected: sig([], 'bool'),
      setChannel: sig(['int']),
      getChannel: sig([], 'byte'),
      setPALevel: sig(['int', 'bool'], 'void', 1),
      getPALevel: sig([], 'byte'),
      setDataRate: sig(['int'], 'bool'),
      getDataRate: sig([], 'byte'),
      setPayloadSize: sig(['int']),
      getPayloadSize: sig([], 'byte'),
      setAddressWidth: sig(['int']),
      setRetries: sig(['int', 'int']),
      setAutoAck: [sig(['bool']), sig(['int', 'bool'])],
      setCRCLength: sig(['int']),
      enableDynamicPayloads: sig([]),
      disableDynamicPayloads: sig([]),
      getDynamicPayloadSize: sig([], 'byte'),
      openWritingPipe: sig(['array']),
      openReadingPipe: sig(['int', 'array']),
      closeReadingPipe: sig(['int']),
      startListening: sig([]),
      stopListening: sig([]),
      available: sig([], 'bool'),
      write: sig(['array', 'int'], 'bool'),
      read: sig(['array', 'int']),
      powerDown: sig([]),
      powerUp: sig([]),
      flush_rx: sig([]),
      flush_tx: sig([]),
      testCarrier: sig([], 'bool'),
      testRPD: sig([], 'bool'),
      failureDetected: sig([], 'bool'),
    },
  },
  /**
   * A serial port on any two Pins (#247): `SoftwareSerial mySerial(rx, tx);`.
   * It talks to an HC-05 or a DFPlayer through the bus hub, as `Serial` does.
   */
  SoftwareSerial: {
    header: 'SoftwareSerial',
    ctor: sig(['int', 'int', 'bool'], 'void', 2),
    prints: true,
    methods: {
      begin: sig(['long']),
      end: sig([]),
      available: sig([], 'int'),
      read: sig([], 'int'),
      peek: sig([], 'int'),
      write: sig(['int'], 'int'),
      listen: sig([], 'bool'),
      isListening: sig([], 'bool'),
      overflow: sig([], 'bool'),
      flush: sig([]),
      readString: sig([], 'String'),
      readStringUntil: sig(['char'], 'String'),
      setTimeout: sig(['long']),
    },
  },
  /**
   * DFRobot's DFPlayer Mini library (#247): `begin(mySerial)` sends a reset
   * and waits for the player to read its card, then each call is one frame.
   */
  DFRobotDFPlayerMini: {
    header: 'DFRobotDFPlayerMini',
    methods: {
      begin: sig(['object', 'bool', 'bool'], 'bool', 1),
      setTimeOut: sig(['long']),
      volume: sig(['int']),
      volumeUp: sig([]),
      volumeDown: sig([]),
      EQ: sig(['int']),
      outputDevice: sig(['int']),
      play: sig(['int'], 'void', 0),
      next: sig([]),
      previous: sig([]),
      playMp3Folder: sig(['int']),
      playFolder: sig(['int', 'int']),
      loop: sig(['int']),
      enableLoopAll: sig([]),
      disableLoopAll: sig([]),
      enableLoop: sig([]),
      disableLoop: sig([]),
      randomAll: sig([]),
      pause: sig([]),
      start: sig([]),
      stop: sig([]),
      sleep: sig([]),
      reset: sig([]),
      available: sig([], 'bool'),
      readType: sig([], 'byte'),
      read: sig([], 'uint'),
      readState: sig([], 'int'),
      readVolume: sig([], 'int'),
      readEQ: sig([], 'int'),
      readFileCounts: sig([], 'int'),
      readCurrentFileNumber: sig([], 'int'),
    },
  },
};
