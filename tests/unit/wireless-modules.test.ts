import { describe, expect, it } from 'vitest';
import {
  ask433Receiver,
  ask433Transmitter,
  hc05,
  hc06Bluetooth,
  hm10Ble,
  loraModule,
  microcontroller,
  picoBoard,
  resistor,
  type Component,
} from '../../src/model';
import { radioDiagnoses } from '../../src/learning/diagnostics/radio-diagnose';
import { wirelessDiagnoses } from '../../src/learning/diagnostics/wireless-diagnose';
import { DIAGNOSIS_RULES } from '../../src/learning/diagnostics/diagnose';
import type { DigitalMessage } from '../../src/sim/digital';
import { Run } from '../../src/sim/run';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';
import {
  AskDecoder,
  askEdges,
  askMessage,
  crcCcitt,
  type AskPacket,
} from '../../src/sim/wireless-radio';
import { hc06AtReply, hm10AtReply } from '../../src/sim/wireless-modules';

/**
 * The #285 wireless modules on the Run's Radio link (ADR-0084): a 433 MHz
 * transmitter and receiver carrying RadioHead ASK packets, the HC-06 and
 * HM-10 serial modules, and LoRa radios on SPI, in C and Python.
 */

const GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);

const nano = (id: string, program: string, pins: Readonly<Record<string, string>>): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': `${id}-5v`, '3V3': `${id}-3v3`, ...pins },
  program,
});
const pico = (id: string, program: string, pins: Readonly<Record<string, string>>): Part => ({
  id,
  definition: picoBoard,
  pins: { ...GROUNDS, '3V3': `${id}-3v3`, VBUS: `${id}-5v`, ...pins },
  program,
  programLanguage: 'python',
});

type Change = { at: number; component: string; text: string };

function run(parts: readonly Part[], seconds: number, inputs: readonly Change[] = []) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  const messages: DigitalMessage[] = [];
  for (const input of [...inputs].sort((a, b) => a.at - b.at)) {
    sim.advance(input.at);
    sim.apply({ type: 'serialInput', component: input.component, text: input.text });
  }
  sim.advance(seconds);
  messages.push(...sim.takeMessages().messages);
  const serial = (component: string) =>
    messages
      .filter((m) => m.type === 'serial' && m.component === component)
      .map((m) => (m as { text: string }).text)
      .join('');
  const radio = messages.filter(
    (m): m is Extract<DigitalMessage, { type: 'radio' }> => m.type === 'radio',
  );
  const text = (from: string, to: string) =>
    radio
      .filter((r) => r.component === from && r.to.includes(to))
      .map((r) => String.fromCharCode(...r.bytes))
      .join('');
  return { sim, serial, radio, text };
}

/** The Diagnoses the last Run gives, for these parts. */
function diagnoses(parts: readonly Part[], sim: TransientSimulation) {
  const sample = { digital: sim.digitalState() } as unknown as Sample;
  const known = parts.map((p) => ({
    component: {
      id: p.id,
      definitionId: p.definition.id,
      settings: p.settings ?? {},
    } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (c: string, pin: string) => parts.find((p) => p.id === c)?.pins[pin];
  return [...radioDiagnoses(known, netOf, sample), ...wirelessDiagnoses(known, netOf, sample)];
}

// ---- RadioHead's packet format ------------------------------------------------------------

describe('RH_ASK packets', () => {
  it('a message keyed at 2000 bit/s decodes to the same payload, with a good FCS', () => {
    const message = askMessage([0x44, 0x69, 0x6e, 0x67]);
    expect(message[0]).toBe(4 + 4 + 3);
    const heard: AskPacket[] = [];
    const decoder = new AskDecoder(2000, (p) => heard.push(p));
    const edges = askEdges(message, 2000, 0.01);
    for (const [t, high] of edges) decoder.edge(high, t);
    decoder.flush(edges.at(-1)![0] + 0.02);
    expect(heard).toHaveLength(1);
    expect(heard[0]!.good).toBe(true);
    expect(String.fromCharCode(...heard[0]!.payload)).toBe('Ding');
    expect(heard[0]!.to).toBe(0xff);
  });

  it('a decoder at another speed hears nothing', () => {
    const heard: AskPacket[] = [];
    const decoder = new AskDecoder(1000, (p) => heard.push(p));
    const edges = askEdges(askMessage([1, 2, 3]), 2000, 0);
    for (const [t, high] of edges) decoder.edge(high, t);
    decoder.flush(1);
    expect(heard.filter((p) => p.good)).toHaveLength(0);
  });

  it('crcCcitt is RadioHead’s CCITT update', () => {
    // The CRC of "123456789" from 0xFFFF, LSB-first reflected form, is 0x6F91.
    let crc = 0xffff;
    for (const c of '123456789') crc = crcCcitt(crc, c.charCodeAt(0));
    expect(crc).toBe(0x6f91);
  });
});

// ---- 433 MHz transmitter and receiver ------------------------------------------------------

const ASK_TX_C = `#include <RH_ASK.h>
#include <SPI.h>

RH_ASK driver;
byte msg[4] = {'D', 'i', 'n', 'g'};

void setup() {
  Serial.begin(9600);
  if (!driver.init()) Serial.println("init failed");
}

void loop() {
  driver.send(msg, 4);
  driver.waitPacketSent();
  Serial.println("sent");
  delay(200);
}
`;

const ASK_RX_C = `#include <RH_ASK.h>
#include <SPI.h>

RH_ASK driver;
byte buf[12];

void setup() {
  Serial.begin(9600);
  driver.init();
}

void loop() {
  byte buflen = 12;
  if (driver.recv(buf, &buflen)) {
    Serial.print("got ");
    Serial.println(buflen);
    if (buf[0] == 'D') Serial.println("Ding!");
  }
}
`;

const askTx = (pins: Readonly<Record<string, string>> = {}, settings = {}): Part => ({
  id: 'tx',
  definition: ask433Transmitter,
  pins: { data: 'a-data', vcc: 'a-5v', gnd: '0', ...pins },
  settings,
});
const askRx = (pins: Readonly<Record<string, string>> = {}, settings = {}): Part => ({
  id: 'rx',
  definition: ask433Receiver,
  pins: { vcc: 'b-5v', data: 'b-data', gnd: '0', ...pins },
  settings,
});

describe('433 MHz transmitter and receiver (#285)', () => {
  it('a packet keyed on D12 reaches the other board’s D11 over the air', () => {
    const { serial, radio } = run(
      [
        nano('a', ASK_TX_C, { D12: 'a-data' }),
        askTx(),
        nano('b', ASK_RX_C, { D11: 'b-data' }),
        askRx(),
      ],
      0.8,
    );
    expect(serial('a')).toContain('sent');
    const sent = radio.filter((r) => r.component === 'tx');
    expect(sent.length).toBeGreaterThan(0);
    expect(sent[0]!.to).toEqual(['rx']);
    expect(serial('b')).toContain('got 4');
    expect(serial('b')).toContain('Ding!');
  });

  it('a 315 MHz receiver doesn’t hear a 433 MHz transmitter, and a Diagnosis says so', () => {
    const parts = [
      nano('a', ASK_TX_C, { D12: 'a-data' }),
      askTx(),
      nano('b', ASK_RX_C, { D11: 'b-data' }),
      askRx({}, { frequency: '315' }),
    ];
    const { serial, radio, sim } = run(parts, 0.6);
    expect(serial('b')).not.toContain('Ding!');
    expect(radio.find((r) => r.component === 'tx')?.lost).toBe('frequency');
    const found = diagnoses(parts, sim);
    const d = found.find((x) => x.rule === 'radioFrequencyMismatch');
    expect(d?.components).toEqual(['tx', 'rx']);
    expect(d?.data).toEqual({ sent: '433', heard: '315' });
    expect(DIAGNOSIS_RULES).toContain('radioFrequencyMismatch');
  });

  it('the receiver’s DATA is noise while nothing sends', () => {
    const COUNT = `void setup() { Serial.begin(9600); pinMode(11, INPUT); }
int last = 0;
long changes = 0;
void loop() {
  int v = digitalRead(11);
  if (v != last) { changes++; last = v; }
  if (millis() > 300) { Serial.println(changes); while (true) {} }
}
`;
    const { serial } = run([nano('b', COUNT, { D11: 'b-data' }), askRx()], 0.4);
    expect(Number(serial('b').trim())).toBeGreaterThan(20);
  });

  it('on 3.3 V the receiver hears nothing, and a Diagnosis says it needs 5 V', () => {
    const parts = [
      nano('a', ASK_TX_C, { D12: 'a-data' }),
      askTx(),
      nano('b', ASK_RX_C, { D11: 'b-data', '5V': 'b-5v-unused', '3V3': 'b-5v' }),
      askRx(),
    ];
    const { serial, sim } = run(parts, 0.6);
    expect(serial('b')).not.toContain('Ding!');
    expect(diagnoses(parts, sim).map((d) => d.rule)).toContain('ask433LowSupply');
  });

  it('a Program sending on another Pin than DATA loses the message, with a Diagnosis', () => {
    const parts = [
      nano('a', ASK_TX_C, { D12: 'a-loose', D7: 'a-data' }),
      askTx(),
      nano('b', ASK_RX_C, { D11: 'b-data' }),
      askRx(),
    ];
    const { serial, sim } = run(parts, 0.6);
    expect(serial('b')).not.toContain('Ding!');
    const d = diagnoses(parts, sim).find((x) => x.rule === 'ask433DataPin');
    expect(d?.components).toContain('tx');
    expect(d?.data?.pin).toBe('12');
  });

  it('receivers at another speed lose it, and a Diagnosis names both speeds', () => {
    const slow = ASK_RX_C.replace('RH_ASK driver;', 'RH_ASK driver(1000, 11, 12);');
    const parts = [
      nano('a', ASK_TX_C, { D12: 'a-data' }),
      askTx(),
      nano('b', slow, { D11: 'b-data' }),
      askRx(),
    ];
    const { serial, sim } = run(parts, 0.6);
    expect(serial('b')).not.toContain('Ding!');
    const d = diagnoses(parts, sim).find((x) => x.rule === 'ask433SpeedMismatch');
    expect(d?.data).toEqual({ sent: '2000', heard: '1000' });
  });

  it('with no common ground the transmitter never keys the carrier', () => {
    const parts = [
      nano('a', ASK_TX_C, { D12: 'a-data' }),
      askTx({ gnd: 'floating' }),
      nano('b', ASK_RX_C, { D11: 'b-data' }),
      askRx(),
    ];
    const { serial, sim } = run(parts, 0.6);
    expect(serial('b')).not.toContain('Ding!');
    expect(diagnoses(parts, sim).map((d) => d.rule)).toContain('ask433NoCommonGround');
  });

  it('Python’s rh_ask sends and receives on two Pico-style boards', () => {
    const TX = `from rh_ask import RH_ASK
import time
rf = RH_ASK(2000, rx_pin=15, tx_pin=14)
rf.init()
while True:
    rf.send(b"Ding")
    rf.wait_packet_sent()
    print("sent")
    time.sleep(0.2)
`;
    const RX = `from rh_ask import RH_ASK
rf = RH_ASK(2000, rx_pin=15, tx_pin=14)
rf.init()
while True:
    msg = rf.recv()
    if msg:
        print("got", msg)
`;
    const parts: Part[] = [
      pico('a', TX, { GP14: 'a-data' }),
      askTx({ vcc: 'a-5v' }),
      pico('b', RX, { GP15: 'b-out' }),
      askRx({ vcc: 'b-5v', data: 'b-data' }),
      // A divider brings the receiver's 5 V DATA down for the 3.3 V board.
      {
        id: 'r1',
        definition: resistor,
        pins: { 1: 'b-data', 2: 'b-out' },
        settings: { resistance: 1000 },
      },
      {
        id: 'r2',
        definition: resistor,
        pins: { 1: 'b-out', 2: '0' },
        settings: { resistance: 2000 },
      },
    ];
    const { serial } = run(parts, 0.8);
    expect(serial('a')).toContain('sent');
    expect(serial('b')).toContain("got b'Ding'");
  });
});

// ---- HC-06 and HM-10 ---------------------------------------------------------------------

const ECHO_C = `void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}
void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == '1') {
      digitalWrite(13, HIGH);
      Serial.println("LED on");
    }
  }
}
`;

describe('HC-06 and HM-10 (#285)', () => {
  const hc06 = (settings = {}): Part => ({
    id: 'bt',
    definition: hc06Bluetooth,
    pins: { vcc: 'a-5v', gnd: '0', txd: 'bt-tx', rxd: 'bt-rx' },
    settings,
  });
  const hm10 = (id = 'ble', pins: Readonly<Record<string, string>> = {}, settings = {}): Part => ({
    id,
    definition: hm10Ble,
    pins: { vcc: 'a-5v', gnd: '0', txd: 'bt-tx', rxd: 'bt-rx', ...pins },
    settings,
  });

  it('the phone switches an LED through an HC-06, as through an HC-05', () => {
    const { serial, text, sim } = run(
      [nano('a', ECHO_C, { D0: 'bt-tx', D1: 'bt-rx' }), hc06({ phone: true })],
      1.2,
      [{ at: 0.8, component: 'bt', text: '1' }],
    );
    expect(serial('a')).toContain('LED on');
    expect(text('bt', 'phone')).toContain('LED on');
    expect(sim.digitalState()?.bt?.linked).toBe(true);
  });

  it('an HC-05 master pairs with an HC-06 of the same name', () => {
    const PING = `void setup() { Serial.begin(9600); }
void loop() { Serial.println("ping"); delay(200); }
`;
    const { text } = run(
      [
        nano('a', PING, { D0: 'm-tx', D1: 'm-rx' }),
        {
          id: 'master',
          definition: hc05,
          pins: { vcc: 'a-5v', gnd: '0', txd: 'm-tx', rxd: 'm-rx' },
          settings: { role: 'master', pairName: 'ROBOT' },
        },
        {
          ...hc06({ pairName: 'robot' }),
          pins: { vcc: 'a-5v', gnd: '0', txd: 's-tx', rxd: 's-rx' },
        },
      ],
      1,
    );
    expect(text('master', 'bt')).toContain('ping');
  });

  it('an unconnected HC-06 answers AT commands with no line ending', () => {
    const AT = `void setup() {
  Serial.begin(9600);
  delay(100);
  Serial.print("AT+NAMEROBOT");
}
void loop() {
  if (Serial.available()) { Serial.write(Serial.read()); }
}
`;
    const { serial } = run([nano('a', AT, { D0: 'bt-tx', D1: 'bt-rx' }), hc06()], 0.6);
    expect(serial('a')).toContain('OKsetname');
    expect(hc06AtReply('AT')).toEqual({ reply: 'OK' });
    expect(hc06AtReply('AT+VERSION').reply).toBe('OKlinvorV1.8');
  });

  it('the phone talks to an HM-10 over BLE; an HC-05 master never pairs with it', () => {
    const { serial, text, radio } = run(
      [
        nano('a', ECHO_C, { D0: 'bt-tx', D1: 'bt-rx' }),
        hm10('ble', {}, { phone: true }),
        {
          id: 'classic',
          definition: hc05,
          pins: { vcc: 'a-5v', gnd: '0', txd: 'c-tx', rxd: 'c-rx' },
          settings: { role: 'master', pairName: 'HC-05' },
        },
      ],
      1.2,
      [{ at: 0.8, component: 'ble', text: '1' }],
    );
    expect(serial('a')).toContain('LED on');
    expect(text('ble', 'phone')).toContain('LED on');
    expect(radio.filter((r) => r.component === 'ble').every((r) => r.link === 'bluetooth')).toBe(
      true,
    );
    expect(hm10AtReply('AT+NAME?', { name: 'HMSOFT', role: 0, address: '1' }).reply).toBe(
      'OK+NAME:HMSOFT',
    );
  });

  it('BRK held LOW drops an HM-10’s link', () => {
    const { sim } = run(
      [nano('a', ECHO_C, { D0: 'bt-tx', D1: 'bt-rx' }), hm10('ble', { brk: '0' }, { phone: true })],
      1.2,
      [{ at: 0.8, component: 'ble', text: '1' }],
    );
    expect(sim.digitalState()?.ble?.linked).toBe(false);
  });
});

// ---- LoRa ----------------------------------------------------------------------------------

const LORA_TX_C = `#include <SPI.h>
#include <LoRa.h>

int counter = 0;

void setup() {
  Serial.begin(9600);
  if (!LoRa.begin(433E6)) {
    Serial.println("Starting LoRa failed!");
    while (true) {}
  }
}

void loop() {
  LoRa.beginPacket();
  LoRa.print("hello ");
  LoRa.print(counter);
  LoRa.endPacket();
  Serial.println("sent");
  counter++;
  delay(300);
}
`;

const LORA_RX_C = `#include <SPI.h>
#include <LoRa.h>

void setup() {
  Serial.begin(9600);
  if (!LoRa.begin(433E6)) {
    Serial.println("Starting LoRa failed!");
    while (true) {}
  }
}

void loop() {
  int packetSize = LoRa.parsePacket();
  if (packetSize) {
    Serial.print("Received '");
    while (LoRa.available()) {
      Serial.print((char)LoRa.read());
    }
    Serial.print("' RSSI ");
    Serial.println(LoRa.packetRssi());
  }
}
`;

const loraPart = (id: string, p: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: loraModule,
  pins: {
    gnd: '0',
    vcc: `${p}-3v3`,
    miso: `${p}-miso`,
    mosi: `${p}-mosi`,
    sck: `${p}-sck`,
    nss: `${p}-nss`,
    rst: `${p}-rst`,
    dio0: `${p}-dio0`,
    ...pins,
  },
});
const nanoLora = (p: string) => ({
  D2: `${p}-dio0`,
  D9: `${p}-rst`,
  D10: `${p}-nss`,
  D11: `${p}-mosi`,
  D12: `${p}-miso`,
  D13: `${p}-sck`,
});

describe('LoRa module (#285)', () => {
  it('LoRa.print packets reach the other board’s parsePacket', () => {
    const { serial, radio } = run(
      [
        nano('a', LORA_TX_C, nanoLora('a')),
        loraPart('ra', 'a'),
        nano('b', LORA_RX_C, nanoLora('b')),
        loraPart('rb', 'b'),
      ],
      1,
    );
    expect(serial('a')).toContain('sent');
    expect(radio.find((r) => r.component === 'ra')?.link).toBe('lora');
    expect(serial('b')).toContain("Received 'hello 0' RSSI -40");
  });

  it('another spreading factor loses the packets, and a Diagnosis names both', () => {
    const sf9 = LORA_RX_C.replace(
      '    while (true) {}\n  }\n}',
      '    while (true) {}\n  }\n  LoRa.setSpreadingFactor(9);\n}',
    );
    const parts = [
      nano('a', LORA_TX_C, nanoLora('a')),
      loraPart('ra', 'a'),
      nano('b', sf9, nanoLora('b')),
      loraPart('rb', 'b'),
    ];
    const { serial, sim } = run(parts, 1);
    expect(serial('b')).not.toContain('Received');
    const d = diagnoses(parts, sim).find((x) => x.rule === 'loraSpreadingFactorMismatch');
    expect(d?.data).toEqual({ sent: '7', heard: '9' });
  });

  it('another sync word or frequency loses them too', () => {
    const sync = LORA_RX_C.replace(
      '    while (true) {}\n  }\n}',
      '    while (true) {}\n  }\n  LoRa.setSyncWord(0xF3);\n}',
    );
    const freq = LORA_RX_C.replace('LoRa.begin(433E6)', 'LoRa.begin(434E6)');
    for (const [program, rule] of [
      [sync, 'loraSyncWordMismatch'],
      [freq, 'radioFrequencyMismatch'],
    ] as const) {
      const parts = [
        nano('a', LORA_TX_C, nanoLora('a')),
        loraPart('ra', 'a'),
        nano('b', program, nanoLora('b')),
        loraPart('rb', 'b'),
      ];
      const { serial, sim } = run(parts, 1);
      expect(serial('b')).not.toContain('Received');
      expect(diagnoses(parts, sim).map((d) => d.rule)).toContain(rule);
    }
  });

  it('with MISO and MOSI swapped LoRa.begin fails', () => {
    const { serial } = run(
      [
        nano('a', LORA_TX_C, nanoLora('a')),
        loraPart('ra', 'a', { miso: 'a-mosi', mosi: 'a-miso' }),
      ],
      0.3,
    );
    expect(serial('a')).toContain('Starting LoRa failed!');
  });

  it('micropython-lib’s lora driver sends and receives on Pico-style boards', () => {
    const TX = `from machine import Pin, SPI
from lora import SX1278
import time
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
modem = SX1278(spi, Pin(17), dio0=Pin(21), reset=Pin(20))
n = 0
while True:
    modem.send(b"temp 21")
    print("sent")
    time.sleep(0.3)
`;
    const RX = `from machine import Pin, SPI
from lora import SX1278
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
modem = SX1278(spi, Pin(17), dio0=Pin(21), reset=Pin(20))
while True:
    rx = modem.recv(timeout_ms=1000)
    if rx:
        print("got", rx)
`;
    const picoLora = (p: string) => ({
      '3V3': `${p}-3v3`,
      GP16: `${p}-miso`,
      GP17: `${p}-nss`,
      GP18: `${p}-sck`,
      GP19: `${p}-mosi`,
      GP20: `${p}-rst`,
      GP21: `${p}-dio0`,
    });
    const { serial } = run(
      [
        pico('a', TX, picoLora('a')),
        loraPart('ra', 'a'),
        pico('b', RX, picoLora('b')),
        loraPart('rb', 'b'),
      ],
      1,
    );
    expect(serial('a')).toContain('sent');
    expect(serial('b')).toContain("got b'temp 21'");
  });
});

// ---- Ratings -----------------------------------------------------------------------------

describe('wireless module ratings (#285)', () => {
  const overVoltage = (part: Part, volts: number) => {
    const r = new Run(partsNetlist([part], [V('supply', 's', '0', volts)]), {
      sampleInterval: 1e-3,
    });
    const { faults } = r.advance(0.01);
    return faults?.find((f) => f.kind === 'overVoltage')?.components ?? [];
  };

  it('5 V on the LoRa module’s 3.3V Pin is an over-voltage Fault; 3.3 V is not', () => {
    const part = loraPart('ra', 'a', { vcc: 's' });
    expect(overVoltage(part, 5)).toContain('ra');
    expect(overVoltage(part, 3.3)).not.toContain('ra');
  });

  it('the 433 MHz receiver takes 5 V but not 9 V; the transmitter takes 9 V', () => {
    expect(overVoltage(askRx({ vcc: 's' }), 9)).toContain('rx');
    expect(overVoltage(askRx({ vcc: 's' }), 5)).not.toContain('rx');
    expect(overVoltage(askTx({ vcc: 's' }), 9)).not.toContain('tx');
  });
});
