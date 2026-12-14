import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { Scalar, ValueType } from './types';

/**
 * The #285 wireless modules' libraries, with the real libraries' names:
 * RadioHead's `RH_ASK.h` (a 433 MHz transmitter and receiver on any Pins) and
 * Sandeep Mistry's `LoRa.h` (an SX127x on SPI, as the `LoRa` object). The
 * board side is `src/sim/wireless-libraries.ts`. The HC-06 and HM-10 need no
 * library: each is a serial port (`Serial`, or `SoftwareSerial`).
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

export const WIRELESS_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  // RadioHead's examples include SPI.h too ("not actually used but needed to compile").
  RH_ASK: {
    includes: ['SPI'],
    constants: { RH_BROADCAST_ADDRESS: int(0xff), RH_ASK_MAX_MESSAGE_LEN: int(60) },
  },
  LoRa: {
    includes: ['SPI'],
    objects: { LoRa: 'LoRaClass' },
    constants: { PA_OUTPUT_RFO_PIN: int(0), PA_OUTPUT_PA_BOOST_PIN: int(1) },
  },
};

export const WIRELESS_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /**
   * A 433 MHz ASK link (RadioHead): `RH_ASK driver;` uses 2000 bit/s, RX on
   * pin 11 and TX on pin 12, or `RH_ASK driver(2000, 4, 5);`. Payloads are
   * `byte` arrays: `driver.send(msg, 4)`, then `driver.recv(buf, &len)`.
   */
  RH_ASK: {
    header: 'RH_ASK',
    ctor: sig(['int', 'int', 'int', 'int', 'bool'], 'void', 0),
    methods: {
      init: sig([], 'bool'),
      send: sig(['array', 'int'], 'bool'),
      waitPacketSent: sig([], 'bool'),
      available: sig([], 'bool'),
      recv: sig(['array'], 'bool', undefined, ['byte']),
      setThisAddress: sig(['int']),
      setHeaderTo: sig(['int']),
      setHeaderFrom: sig(['int']),
      setHeaderId: sig(['int']),
      setHeaderFlags: sig(['int']),
      setPromiscuous: sig(['bool']),
      headerTo: sig([], 'byte'),
      headerFrom: sig([], 'byte'),
      headerId: sig([], 'byte'),
      headerFlags: sig([], 'byte'),
      maxMessageLength: sig([], 'byte'),
      speed: sig([], 'int'),
      setModeIdle: sig([]),
      setModeRx: sig([]),
      setModeTx: sig([]),
    },
  },
  /**
   * An SX127x LoRa radio (arduino-LoRa): the `LoRa` object, NSS on pin 10,
   * RST on 9 and DIO0 on 2 unless `LoRa.setPins(ss, reset, dio0)` says
   * otherwise. `LoRa.begin(433E6)`, then `beginPacket()`, `print(…)` and
   * `endPacket()` to send; `parsePacket()` and `read()` to receive.
   */
  LoRaClass: {
    header: 'LoRa',
    prints: true,
    methods: {
      begin: sig(['long'], 'int'),
      end: sig([]),
      setPins: sig(['int', 'int', 'int'], 'void', 1),
      beginPacket: sig(['int'], 'int', 0),
      endPacket: sig(['bool'], 'int', 0),
      isTransmitting: sig([], 'bool'),
      parsePacket: sig(['int'], 'int', 0),
      packetRssi: sig([], 'int'),
      packetSnr: sig([], 'float'),
      rssi: sig([], 'int'),
      write: [sig(['int'], 'int'), sig(['array', 'int'], 'int')],
      available: sig([], 'int'),
      read: sig([], 'int'),
      peek: sig([], 'int'),
      readString: sig([], 'String'),
      receive: sig(['int'], 'void', 0),
      idle: sig([]),
      sleep: sig([]),
      setFrequency: sig(['long']),
      setSpreadingFactor: sig(['int']),
      getSpreadingFactor: sig([], 'int'),
      setSignalBandwidth: sig(['long']),
      setCodingRate4: sig(['int']),
      setSyncWord: sig(['int']),
      setPreambleLength: sig(['long']),
      setTxPower: sig(['int', 'int'], 'void', 1),
      enableCrc: sig([]),
      disableCrc: sig([]),
    },
  },
};
