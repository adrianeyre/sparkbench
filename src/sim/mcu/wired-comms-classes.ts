import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { Scalar, ValueType } from './types';

/**
 * The headers and classes of the wired and network comms libraries (#286),
 * with the real libraries' method names and constants: coryjfowler's
 * `mcp_can.h` (`MCP_CAN`), the Arduino `Ethernet.h` (`Ethernet`,
 * `EthernetClient`), `Adafruit_PN532.h`, 4-20ma's `ModbusMaster.h`, CMB27's
 * `ModbusRTUSlave.h`, arduino12's `rdm6300.h`, simonmonk's `TEA5767Radio.h`
 * and mroger's `TEA5767N.h`. The board side is `src/sim/wired-comms-libraries.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
  out?: readonly Scalar[],
  outAt?: number,
): MethodSignature => ({
  args,
  returns,
  ...(min !== undefined && { min }),
  ...(out !== undefined && { out }),
  ...(outAt !== undefined && { outAt }),
});

const byte = (value: number) => ({ value, type: 'byte' as const });
const int = (value: number) => ({ value, type: 'int' as const });

/** `mcp_can_dfs.h`'s bit rates, in the order of `MCP_CAN_SPEEDS`. */
const CAN_SPEEDS = [
  'CAN_4K096BPS',
  'CAN_5KBPS',
  'CAN_10KBPS',
  'CAN_20KBPS',
  'CAN_31K25BPS',
  'CAN_33K3BPS',
  'CAN_40KBPS',
  'CAN_50KBPS',
  'CAN_80KBPS',
  'CAN_100KBPS',
  'CAN_125KBPS',
  'CAN_200KBPS',
  'CAN_250KBPS',
  'CAN_500KBPS',
  'CAN_1000KBPS',
];

/** ModbusMaster's result codes, as `node.ku8MBSuccess` reads them. */
export const MODBUS_MASTER_CODES: Readonly<Record<string, number>> = {
  ku8MBSuccess: 0x00,
  ku8MBIllegalFunction: 0x01,
  ku8MBIllegalDataAddress: 0x02,
  ku8MBIllegalDataValue: 0x03,
  ku8MBSlaveDeviceFailure: 0x04,
  ku8MBInvalidSlaveID: 0xe0,
  ku8MBInvalidFunction: 0xe1,
  ku8MBResponseTimedOut: 0xe2,
  ku8MBInvalidCRC: 0xe3,
};

export const WIRED_COMMS_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  mcp_can: {
    includes: ['SPI'],
    constants: {
      ...Object.fromEntries(CAN_SPEEDS.map((name, i) => [name, byte(i)])),
      MCP_20MHZ: byte(0),
      MCP_16MHZ: byte(1),
      MCP_8MHZ: byte(2),
      MCP_STDEXT: byte(0),
      MCP_STD: byte(1),
      MCP_EXT: byte(2),
      MCP_ANY: byte(3),
      MCP_NORMAL: byte(0x00),
      MCP_SLEEP: byte(0x20),
      MCP_LOOPBACK: byte(0x40),
      MCP_LISTENONLY: byte(0x60),
      MODE_CONFIG: byte(0x80),
      CAN_OK: byte(0),
      CAN_FAILINIT: byte(1),
      CAN_FAILTX: byte(2),
      CAN_MSGAVAIL: byte(3),
      CAN_NOMSG: byte(4),
      CAN_CTRLERROR: byte(5),
      CAN_GETTXBFTIMEOUT: byte(6),
      CAN_SENDMSGTIMEOUT: byte(7),
      CAN_FAIL: byte(0xff),
    },
  },
  Ethernet: {
    includes: ['SPI'],
    objects: { Ethernet: 'EthernetClass' },
    constants: {
      EthernetNoHardware: int(0),
      EthernetW5100: int(1),
      EthernetW5200: int(2),
      EthernetW5500: int(3),
      Unknown: int(0),
      LinkON: int(1),
      LinkOFF: int(2),
    },
  },
  Adafruit_PN532: {
    includes: ['Wire', 'SPI'],
    constants: {
      PN532_MIFARE_ISO14443A: byte(0x00),
      MIFARE_CMD_AUTH_A: byte(0x60),
      MIFARE_CMD_AUTH_B: byte(0x61),
    },
  },
  ModbusMaster: {},
  ModbusRTUSlave: {},
  rdm6300: {},
  TEA5767Radio: { includes: ['Wire'] },
  TEA5767N: { includes: ['Wire'] },
};

export const WIRED_COMMS_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /**
   * An MCP2515 CAN controller on SPI: `MCP_CAN CAN0(10);`,
   * `CAN0.begin(MCP_ANY, CAN_500KBPS, MCP_8MHZ)`, then `CAN0.setMode(MCP_NORMAL)`.
   */
  MCP_CAN: {
    header: 'mcp_can',
    ctor: sig(['int']),
    methods: {
      begin: sig(['byte', 'byte', 'byte'], 'byte'),
      setMode: sig(['byte'], 'byte'),
      init_Mask: sig(['byte', 'byte', 'ulong'], 'byte'),
      init_Filt: sig(['byte', 'byte', 'ulong'], 'byte'),
      sendMsgBuf: [
        sig(['ulong', 'byte', 'array'], 'byte'),
        sig(['ulong', 'byte', 'byte', 'array'], 'byte'),
      ],
      // `readMsgBuf(&id, &len, buf)`: the ID and length come back through the first two.
      readMsgBuf: sig(['array'], 'byte', undefined, ['ulong', 'byte'], 0),
      checkReceive: sig([], 'byte'),
      checkError: sig([], 'byte'),
      getError: sig([], 'byte'),
      errorCountRX: sig([], 'byte'),
      errorCountTX: sig([], 'byte'),
      enOneShotTX: sig([], 'byte'),
      disOneShotTX: sig([], 'byte'),
    },
  },
  /** `Ethernet`: a W5500 (or W5100/W5200) on SPI, `Ethernet.init(10)` then `Ethernet.begin(mac)`. */
  EthernetClass: {
    header: 'Ethernet',
    methods: {
      init: sig(['int']),
      begin: sig(['array', 'ulong'], 'int', 1),
      localIP: sig([], 'String'),
      linkStatus: sig([], 'int'),
      hardwareStatus: sig([], 'int'),
      maintain: sig([], 'int'),
    },
  },
  /** A TCP connection over Ethernet: `client.connect("192.168.4.1", 80)`, then `client.println(…)`. */
  EthernetClient: {
    header: 'Ethernet',
    prints: true,
    methods: {
      connect: sig(['String', 'int'], 'int'),
      connected: sig([], 'byte'),
      available: sig([], 'int'),
      read: sig([], 'int'),
      peek: sig([], 'int'),
      readString: sig([], 'String'),
      readStringUntil: sig(['char'], 'String'),
      write: sig(['byte'], 'int'),
      stop: sig([]),
    },
  },
  /**
   * A PN532 NFC reader: `Adafruit_PN532 nfc(IRQ, RESET);` on I2C,
   * `Adafruit_PN532 nfc(SS);` on hardware SPI, or `(SCK, MISO, MOSI, SS)` on
   * any four Pins.
   */
  Adafruit_PN532: {
    header: 'Adafruit_PN532',
    ctor: [sig(['int']), sig(['int', 'int']), sig(['int', 'int', 'int', 'int'])],
    methods: {
      begin: sig([], 'bool'),
      getFirmwareVersion: sig([], 'ulong'),
      SAMConfig: sig([], 'bool'),
      setPassiveActivationRetries: sig(['byte'], 'bool'),
      // `readPassiveTargetID(PN532_MIFARE_ISO14443A, uid, &uidLength[, timeout])`
      readPassiveTargetID: [
        sig(['byte', 'array'], 'bool', undefined, ['byte'], 2),
        sig(['byte', 'array', 'int'], 'bool', undefined, ['byte'], 2),
      ],
      mifareclassic_AuthenticateBlock: sig(['array', 'byte', 'ulong', 'byte', 'array'], 'byte'),
      mifareclassic_ReadDataBlock: sig(['byte', 'array'], 'byte'),
      mifareclassic_WriteDataBlock: sig(['byte', 'array'], 'byte'),
    },
  },
  /**
   * A Modbus RTU master on a serial port: `node.begin(1, Serial)`, with
   * `preTransmission` and `postTransmission` switching an RS-485 module's DE
   * and RE Pins.
   */
  ModbusMaster: {
    header: 'ModbusMaster',
    methods: {
      begin: sig(['byte', 'object']),
      preTransmission: sig(['handler']),
      postTransmission: sig(['handler']),
      readCoils: sig(['uint', 'uint'], 'byte'),
      readHoldingRegisters: sig(['uint', 'uint'], 'byte'),
      readInputRegisters: sig(['uint', 'uint'], 'byte'),
      writeSingleCoil: sig(['uint', 'byte'], 'byte'),
      writeSingleRegister: sig(['uint', 'uint'], 'byte'),
      writeMultipleRegisters: sig(['uint', 'uint'], 'byte'),
      getResponseBuffer: sig(['byte'], 'uint'),
      clearResponseBuffer: sig([]),
      setTransmitBuffer: sig(['byte', 'uint'], 'byte'),
      clearTransmitBuffer: sig([]),
    },
    properties: Object.fromEntries(Object.keys(MODBUS_MASTER_CODES).map((k) => [k, 'byte'])),
  },
  /**
   * A Modbus RTU slave on a serial port: `ModbusRTUSlave modbus(Serial, DE_PIN);`,
   * `modbus.configureHoldingRegisters(registers, 4)`, `modbus.begin(1, 9600)`
   * then `modbus.poll()` in `loop`.
   */
  ModbusRTUSlave: {
    header: 'ModbusRTUSlave',
    ctor: sig(['object', 'int'], 'void', 1),
    methods: {
      configureCoils: sig(['array', 'uint']),
      configureHoldingRegisters: sig(['array', 'uint']),
      configureInputRegisters: sig(['array', 'uint']),
      begin: sig(['byte', 'ulong']),
      poll: sig([], 'byte'),
    },
  },
  /** An RDM6300 125 kHz reader on a serial receive Pin: `rdm6300.begin(RX_PIN)`. */
  Rdm6300: {
    header: 'rdm6300',
    methods: {
      begin: sig(['int', 'int'], 'void', 1),
      update: sig([], 'bool'),
      get_tag_id: sig([], 'ulong'),
      get_new_tag_id: sig([], 'ulong'),
      is_tag_near: sig([], 'bool'),
    },
  },
  /** simonmonk's TEA5767 library: `radio.setFrequency(93.2)`. */
  TEA5767Radio: {
    header: 'TEA5767Radio',
    methods: { setFrequency: sig(['float']) },
  },
  /** mroger's TEA5767N: tuning, search, signal level and stereo. */
  TEA5767N: {
    header: 'TEA5767N',
    methods: {
      selectFrequency: sig(['float']),
      selectFrequencyMuting: sig(['float']),
      readFrequencyInMHz: sig([], 'float'),
      getSignalLevel: sig([], 'byte'),
      isStereo: sig([], 'byte'),
      isReady: sig([], 'byte'),
      isBandLimitReached: sig([], 'byte'),
      mute: sig([]),
      turnTheSoundBackOn: sig([]),
      setStereoReception: sig([]),
      setMonoReception: sig([]),
      setStandByOn: sig([]),
      setStandByOff: sig([]),
      setSearchUp: sig([]),
      setSearchDown: sig([]),
      setSearchLowStopLevel: sig([]),
      setSearchMidStopLevel: sig([]),
      setSearchHighStopLevel: sig([]),
      searchNext: sig([], 'byte'),
      searchNextMuting: sig([], 'byte'),
    },
  },
};
