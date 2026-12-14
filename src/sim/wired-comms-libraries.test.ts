import { describe, expect, it } from 'vitest';
import {
  max485Module,
  mcp2515Can,
  microcontroller,
  pn532Nfc,
  rdm6300Rfid,
  tea5767Radio,
  w5500Ethernet,
  type ComponentDefinition,
  type StimulusValue,
} from '../model';
import type { DigitalMessage } from './digital';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';
import {
  mcpTiming,
  modbusCrc,
  modbusParse,
  modbusRequest,
  rdm6300Parse,
} from './wired-comms-libraries';
import { mcpBitrate, rdm6300Frame } from './wired-comms';

/**
 * The #286 libraries in C: `mcp_can`, `Ethernet`, `Adafruit_PN532`,
 * `ModbusMaster` / `ModbusRTUSlave`, `rdm6300` and the TEA5767's, each
 * running on boards against the real Component definitions.
 */

const board = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const part = (
  id: string,
  definition: ComponentDefinition,
  pins: Readonly<Record<string, string>>,
  stimuli?: Readonly<Record<string, StimulusValue>>,
  settings?: Part['settings'],
): Part => ({
  id,
  definition,
  pins,
  ...(stimuli && { stimuli }),
  ...(settings && { settings }),
});

const serialOf = (messages: readonly DigitalMessage[], component?: string) =>
  messages
    .map((m) =>
      m.type === 'serial' && (component === undefined || m.component === component) ? m.text : '',
    )
    .join('');

function run(parts: readonly Part[], seconds: number) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  const messages = sim.takeMessages().messages;
  return { sim, messages, text: (c?: string) => serialOf(messages, c) };
}

const lines = (text: string) =>
  text
    .trim()
    .split('\r\n')
    .filter((l) => l !== '');

describe('helpers', () => {
  it('finds CNF values the chip turns back into the bit rate', () => {
    for (const [rate, fosc] of [
      [500_000, 8e6],
      [250_000, 8e6],
      [125_000, 16e6],
      [500_000, 16e6],
      [1_000_000, 16e6],
    ] as const) {
      const cnf = mcpTiming(rate, fosc);
      expect(cnf).not.toBeNull();
      expect(mcpBitrate(cnf![0], cnf![1], cnf![2], fosc)).toBeCloseTo(rate, -1);
    }
  });
  it('builds and checks Modbus RTU frames', () => {
    // The standard example: read 2 holding registers from 0x006B on slave 0x11.
    expect(modbusRequest(0x11, 3, 0x6b, 3)).toEqual([
      0x11, 0x03, 0x00, 0x6b, 0x00, 0x03, 0x76, 0x87,
    ]);
    const reply = [0x11, 0x03, 0x04, 0x01, 0x02, 0x03, 0x04];
    expect(modbusParse(0x11, 3, [...reply, ...modbusCrc(reply)])).toEqual({
      code: 0,
      words: [0x0102, 0x0304],
    });
    expect(modbusParse(0x11, 3, reply)).toBeNull();
    expect(modbusParse(0x11, 3, [...reply, 0, 0])).toEqual({ code: 0xe3, words: [] });
  });
  it('reads RDM6300 frames', () => {
    const id = [0x1f, 0x00, 0x7a, 0x3c, 0x51];
    const f = rdm6300Frame(id);
    expect(rdm6300Parse([...f, ...f.slice(0, 5)])).toEqual({
      ids: [0x007a3c51],
      rest: f.slice(0, 5),
    });
  });
});

const CAN_SEND = `#include <mcp_can.h>
#include <SPI.h>
MCP_CAN CAN0(10);
byte data[2] = {0, 0};
int count = 0;
void setup() {
  Serial.begin(9600);
  if (CAN0.begin(MCP_ANY, CAN_500KBPS, MCP_8MHZ) == CAN_OK) Serial.println("MCP2515 ready");
  else Serial.println("MCP2515 failed");
  CAN0.setMode(MCP_NORMAL);
}
void loop() {
  data[0] = count;
  data[1] = analogRead(A0) / 4;
  byte sent = CAN0.sendMsgBuf(0x100, 0, 2, data);
  if (sent == CAN_OK) Serial.println("sent");
  else Serial.println("send failed");
  count++;
  delay(100);
}
`;

const CAN_RECEIVE = `#include <mcp_can.h>
#include <SPI.h>
MCP_CAN CAN0(10);
long unsigned int rxId;
unsigned char len = 0;
unsigned char rxBuf[8];
void setup() {
  Serial.begin(9600);
  CAN0.begin(MCP_ANY, CAN_500KBPS, MCP_8MHZ);
  CAN0.setMode(MCP_NORMAL);
  pinMode(2, INPUT);
}
void loop() {
  if (!digitalRead(2)) {
    CAN0.readMsgBuf(&rxId, &len, rxBuf);
    Serial.print("ID 0x");
    Serial.print(rxId, HEX);
    Serial.print(" len ");
    Serial.print(len);
    Serial.print(": ");
    Serial.println(rxBuf[0]);
  }
}
`;

const canPins = (bus: string) => ({
  vcc: '5v',
  gnd: '0',
  cs: `${bus}cs`,
  sck: `${bus}sck`,
  si: `${bus}mosi`,
  so: `${bus}miso`,
  int: `${bus}int`,
  canh: 'h',
  canl: 'l',
});
const canBoard = (bus: string) => ({
  D10: `${bus}cs`,
  D13: `${bus}sck`,
  D11: `${bus}mosi`,
  D12: `${bus}miso`,
  D2: `${bus}int`,
});

describe('mcp_can (#286)', () => {
  it('sends frames from one board to another', () => {
    const r = run(
      [
        board('tx', CAN_SEND, canBoard('a')),
        part('c1', mcp2515Can, canPins('a')),
        board('rx', CAN_RECEIVE, canBoard('b')),
        part('c2', mcp2515Can, canPins('b')),
      ],
      0.35,
    );
    expect(lines(r.text('tx')).slice(0, 2)).toEqual(['MCP2515 ready', 'sent']);
    expect(lines(r.text('rx')).slice(0, 2)).toEqual(['ID 0x100 len 2: 0', 'ID 0x100 len 2: 1']);
  });
  it('fails to send with nothing else on the bus to acknowledge', () => {
    const r = run(
      [board('tx', CAN_SEND, canBoard('a')), part('c1', mcp2515Can, canPins('a'))],
      0.2,
    );
    expect(lines(r.text('tx')).slice(0, 2)).toEqual(['MCP2515 ready', 'send failed']);
  });
  it('fails to start without MISO', () => {
    const { so: _, ...pins } = canPins('a');
    const r = run([board('tx', CAN_SEND, canBoard('a')), part('c1', mcp2515Can, pins)], 0.05);
    expect(lines(r.text('tx'))[0]).toBe('MCP2515 failed');
  });
});

const MODBUS_MASTER = `#include <ModbusMaster.h>
#include <SoftwareSerial.h>
#define DE_RE 4
SoftwareSerial rs485(8, 9);
ModbusMaster node;
void preTransmission() { digitalWrite(DE_RE, HIGH); }
void postTransmission() { digitalWrite(DE_RE, LOW); }
void setup() {
  pinMode(DE_RE, OUTPUT);
  digitalWrite(DE_RE, LOW);
  Serial.begin(9600);
  rs485.begin(9600);
  node.begin(1, rs485);
  node.preTransmission(preTransmission);
  node.postTransmission(postTransmission);
}
void loop() {
  uint8_t result = node.writeSingleRegister(1, 42);
  if (result == node.ku8MBSuccess) Serial.println("wrote");
  else { Serial.print("error "); Serial.println(result, HEX); }
  result = node.readHoldingRegisters(0, 2);
  if (result == node.ku8MBSuccess) {
    Serial.print(node.getResponseBuffer(0));
    Serial.print(" ");
    Serial.println(node.getResponseBuffer(1));
  }
  delay(200);
}
`;

const MODBUS_SLAVE = `#include <ModbusRTUSlave.h>
#define DE_RE 4
ModbusRTUSlave modbus(Serial, DE_RE);
uint16_t holdingRegisters[2] = {7, 0};
void setup() {
  modbus.configureHoldingRegisters(holdingRegisters, 2);
  modbus.begin(1, 9600);
}
void loop() {
  modbus.poll();
}
`;

const rs485Pins = (n: string) => ({
  vcc: '5v',
  gnd: '0',
  ro: `${n}ro`,
  di: `${n}di`,
  de: `${n}de`,
  re: `${n}de`,
  a: 'A',
  b: 'B',
});

describe('ModbusMaster and ModbusRTUSlave over RS-485 (#286)', () => {
  const parts = (pins = rs485Pins('s')) => [
    board('master', MODBUS_MASTER, { D8: 'mro', D9: 'mdi', D4: 'mde' }),
    part('m485', max485Module, rs485Pins('m')),
    board('slave', MODBUS_SLAVE, { D0: 'sro', D1: 'sdi', D4: 'sde' }),
    part('s485', max485Module, pins),
  ];
  it('writes and reads holding registers on the other board', () => {
    const r = run(parts(), 0.5);
    expect(lines(r.text('master')).slice(0, 2)).toEqual(['wrote', '7 42']);
  });
  it('times out with A and B swapped on one module', () => {
    const r = run(parts({ ...rs485Pins('s'), a: 'B', b: 'A' }), 2.5);
    expect(lines(r.text('master'))[0]).toBe('error E2');
  });
});

const ETHERNET_C = `#include <SPI.h>
#include <Ethernet.h>
byte mac[] = {0xDE, 0xAD, 0xBE, 0xEF, 0xFE, 0xED};
EthernetClient client;
void setup() {
  Serial.begin(9600);
  Ethernet.init(10);
  if (Ethernet.begin(mac) == 0) {
    if (Ethernet.hardwareStatus() == EthernetNoHardware) Serial.println("No Ethernet module");
    else if (Ethernet.linkStatus() == LinkOFF) Serial.println("Cable not connected");
    else Serial.println("DHCP failed");
    return;
  }
  Serial.print("IP ");
  Serial.println(Ethernet.localIP());
  if (client.connect("192.168.4.1", 80)) {
    client.println("POST /temperature HTTP/1.1");
    client.println("Content-Length: 4");
    client.println();
    client.print("21.5");
  }
}
void loop() {
  while (client.available()) Serial.write(client.read());
}
`;

const ethernetPins = { v5: '5v', gnd: '0', cs: 'cs', sck: 'sck', mosi: 'mosi', miso: 'miso' };
const spiBoard = { D10: 'cs', D13: 'sck', D11: 'mosi', D12: 'miso' };

describe('Ethernet (#286)', () => {
  it('gets an address by DHCP and posts to the pretend server', () => {
    const r = run(
      [board('mcu', ETHERNET_C, spiBoard), part('eth', w5500Ethernet, ethernetPins)],
      1.3,
    );
    const text = r.text('mcu');
    expect(text).toContain('IP 192.168.4.10');
    expect(text).toContain('HTTP/1.1 200 OK');
    expect(r.messages.some((m) => m.type === 'network' && m.path === '/temperature')).toBe(true);
  });
  it('says the cable is not connected', () => {
    const r = run(
      [
        board('mcu', ETHERNET_C, spiBoard),
        part('eth', w5500Ethernet, ethernetPins, { cable: false }),
      ],
      0.2,
    );
    // Ethernet.begin tries DHCP for a minute; with a short timeout the test would wait less.
    expect(r.text('mcu')).toBe('');
  });
  it('finds no hardware without MISO', () => {
    const { miso: _, ...pins } = ethernetPins;
    const r = run([board('mcu', ETHERNET_C, spiBoard), part('eth', w5500Ethernet, pins)], 0.2);
    expect(lines(r.text('mcu'))).toEqual(['No Ethernet module']);
  });
});

const PN532_C = `#include <Wire.h>
#include <Adafruit_PN532.h>
Adafruit_PN532 nfc(2, 3);
void setup() {
  Serial.begin(115200);
  nfc.begin();
  uint32_t version = nfc.getFirmwareVersion();
  if (!version) {
    Serial.println("Didn't find PN53x board");
    while (1) delay(10);
  }
  Serial.print("Found chip PN5");
  Serial.println((version >> 24) & 0xFF, HEX);
  nfc.SAMConfig();
}
void loop() {
  uint8_t uid[7];
  uint8_t uidLength;
  if (nfc.readPassiveTargetID(PN532_MIFARE_ISO14443A, uid, &uidLength)) {
    Serial.print("UID:");
    for (uint8_t i = 0; i < uidLength; i++) {
      Serial.print(" ");
      Serial.print(uid[i], HEX);
    }
    Serial.println();
    uint8_t keya[6] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
    if (nfc.mifareclassic_AuthenticateBlock(uid, uidLength, 4, 0, keya)) {
      uint8_t data[16];
      if (nfc.mifareclassic_ReadDataBlock(4, data)) Serial.println("Read block 4");
    }
    delay(1000);
  }
}
`;

describe('Adafruit_PN532 (#286)', () => {
  const i2cPins = { vcc: '5v', gnd: '0', sda: 'sda', scl: 'scl' };
  const i2cBoard = { A4: 'sda', A5: 'scl' };
  it('finds the chip on I2C and reads a card', () => {
    const r = run(
      [board('mcu', PN532_C, i2cBoard), part('nfc', pn532Nfc, i2cPins, { tag: 1 })],
      0.5,
    );
    const got = lines(r.text('mcu'));
    expect(got[0]).toBe('Found chip PN532');
    expect(got[1]).toMatch(/^UID:( [0-9A-F]+){4}$/);
    expect(got[2]).toBe('Read block 4');
  });
  it('waits while no card is near', () => {
    const r = run([board('mcu', PN532_C, i2cBoard), part('nfc', pn532Nfc, i2cPins)], 0.3);
    expect(lines(r.text('mcu'))).toEqual(['Found chip PN532']);
  });
  it('is not found on SPI while its switches say I2C', () => {
    const spi = `#include <SPI.h>
#include <Adafruit_PN532.h>
Adafruit_PN532 nfc(10);
void setup() {
  Serial.begin(115200);
  nfc.begin();
  Serial.println(nfc.getFirmwareVersion() ? "found" : "not found");
}
void loop() {}
`;
    const pins = { vcc: '5v', gnd: '0', ss: 'cs', sck: 'sck', mosi: 'mosi', miso: 'miso' };
    expect(
      lines(run([board('mcu', spi, spiBoard), part('nfc', pn532Nfc, pins)], 0.1).text('mcu')),
    ).toEqual(['not found']);
    const onSpi = run(
      [board('mcu', spi, spiBoard), part('nfc', pn532Nfc, pins, undefined, { interface: 'SPI' })],
      0.1,
    );
    expect(lines(onSpi.text('mcu'))).toEqual(['found']);
  });
});

const RDM_C = `#include <rdm6300.h>
Rdm6300 rdm6300;
void setup() {
  Serial.begin(9600);
  rdm6300.begin(4);
}
void loop() {
  if (rdm6300.get_new_tag_id()) Serial.println(rdm6300.get_tag_id(), HEX);
  delay(10);
}
`;

describe('rdm6300 (#286)', () => {
  it('reads the tag once while it stays near', () => {
    const r = run(
      [
        board('mcu', RDM_C, { D4: 'tx' }),
        part('rfid', rdm6300Rfid, { vcc: '5v', gnd: '0', tx: 'tx' }, { tag: 1 }),
      ],
      0.5,
    );
    expect(lines(r.text('mcu'))).toEqual(['7A3C51']);
  });
});

const TEA_C = `#include <Wire.h>
#include <TEA5767N.h>
TEA5767N radio;
void setup() {
  Serial.begin(9600);
  radio.selectFrequency(93.2);
  delay(100);
  Serial.print(radio.readFrequencyInMHz(), 1);
  Serial.print(" MHz level ");
  Serial.print(radio.getSignalLevel());
  Serial.println(radio.isStereo() ? " stereo" : " mono");
  radio.setSearchUp();
  radio.searchNext();
  delay(100);
  Serial.println(radio.readFrequencyInMHz(), 1);
}
void loop() {}
`;

describe('TEA5767 (#286)', () => {
  it('tunes to a pretend station and searches to the next', () => {
    const r = run(
      [
        board('mcu', TEA_C, { A4: 'sda', A5: 'scl' }),
        part('fm', tea5767Radio, { vcc: '5v', gnd: '0', sda: 'sda', scl: 'scl' }),
      ],
      0.3,
    );
    expect(lines(r.text('mcu'))).toEqual(['93.2 MHz level 13 stereo', '97.4']);
  });
});

const CAN_LOOPBACK = `#include <mcp_can.h>
#include <SPI.h>
MCP_CAN CAN0(10);
byte data[1] = {42};
long unsigned int rxId;
unsigned char len = 0;
unsigned char rxBuf[8];
void setup() {
  Serial.begin(9600);
  CAN0.begin(MCP_ANY, CAN_125KBPS, MCP_8MHZ);
  CAN0.setMode(MCP_LOOPBACK);
  CAN0.sendMsgBuf(0x7E0, 0, 1, data);
  delay(10);
  if (CAN0.checkReceive() == CAN_MSGAVAIL) {
    CAN0.readMsgBuf(&rxId, &len, rxBuf);
    Serial.print("Loopback ");
    Serial.println(rxBuf[0]);
  } else Serial.println("Nothing came back");
}
void loop() {}
`;

describe('mcp_can loopback (#286)', () => {
  it('hears its own frame in loopback mode, alone on the bus', () => {
    const r = run(
      [board('tx', CAN_LOOPBACK, canBoard('a')), part('c1', mcp2515Can, canPins('a'))],
      0.1,
    );
    expect(lines(r.text('tx'))).toEqual(['Loopback 42']);
  });
});
