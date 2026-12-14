import { describe, expect, it } from 'vitest';
import { hc05, microcontroller, nrf24l01 } from '../model';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import type { BusHub } from './bus';
import { TransientSimulation } from './transient';

const nano = (id: string, program: string, pins: Readonly<Record<string, string>>): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': `${id}5v`, '3V3': `${id}3v3`, ...pins },
  program,
});

const radio = (id: string, board: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: nrf24l01,
  pins: {
    gnd: '0',
    vcc: `${board}3v3`,
    ce: `${board}ce`,
    csn: `${board}csn`,
    sck: `${board}sck`,
    mosi: `${board}mosi`,
    miso: `${board}miso`,
    ...pins,
  },
});
const spiPins = (b: string) => ({
  D9: `${b}ce`,
  D10: `${b}csn`,
  D11: `${b}mosi`,
  D12: `${b}miso`,
  D13: `${b}sck`,
});

const SENDER = `#include <SPI.h>
#include <RF24.h>
RF24 radio(9, 10);
byte address[5] = {'N', 'O', 'D', 'E', '1'};
int count = 0;
void setup() {
  Serial.begin(9600);
  radio.begin();
  radio.openWritingPipe(address);
  radio.stopListening();
}
void loop() {
  count++;
  bool ok = radio.write(&count, sizeof(count));
  Serial.println(ok ? "sent" : "lost");
  delay(100);
}
`;

const RECEIVER = (channel = 76) => `#include <SPI.h>
#include <RF24.h>
RF24 radio(9, 10);
byte address[5] = {'N', 'O', 'D', 'E', '1'};
void setup() {
  Serial.begin(9600);
  radio.begin();
  radio.setChannel(${channel});
  radio.openReadingPipe(1, address);
  radio.startListening();
}
void loop() {
  if (radio.available()) {
    int value = 0;
    radio.read(&value, sizeof(value));
    Serial.println(value);
  }
}
`;

function run(parts: Part[], seconds = 0.35) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  const { messages } = sim.takeMessages();
  const serial = (c: string) =>
    messages
      .filter((m) => m.type === 'serial' && m.component === c)
      .map((m) => (m.type === 'serial' ? m.text : ''))
      .join('');
  const radioMessages = messages.filter((m) => m.type === 'radio');
  return { sim, serial, radioMessages, state: sim.digitalState() };
}

describe('nRF24L01 Radio link (#223, #245)', () => {
  it('passes an int from one board to another, and lists the messages', () => {
    const { serial, radioMessages } = run([
      nano('A', SENDER, spiPins('A')),
      radio('R1', 'A'),
      nano('B', RECEIVER(), spiPins('B')),
      radio('R2', 'B'),
    ]);
    expect(serial('A')).toContain('sent');
    const got = serial('B').trim().split('\r\n').map(Number);
    expect(got.length).toBeGreaterThan(2);
    expect(got.slice(0, 3)).toEqual([1, 2, 3]);
    const first = radioMessages[0];
    expect(first).toMatchObject({ link: 'nrf24', from: 'R1', to: ['R2'] });
    expect(first?.type === 'radio' && first.bytes.slice(0, 2)).toEqual([1, 0]);
  });

  it('another channel loses the message, and says why', () => {
    const { serial, radioMessages, state } = run([
      nano('A', SENDER, spiPins('A')),
      radio('R1', 'A'),
      nano('B', RECEIVER(90), spiPins('B')),
      radio('R2', 'B'),
    ]);
    expect(serial('A')).toContain('lost');
    expect(serial('B')).toBe('');
    expect(radioMessages[0]).toMatchObject({ to: [], lost: 'channel' });
    expect(state?.R1?.radioLost).toBe(3);
  });

  // The unpowered radio's floating supply takes many small solver steps: about 20 s idle.
  it('an unpowered receiver loses it', { timeout: 120_000 }, () => {
    const { radioMessages } = run([
      nano('A', SENDER, spiPins('A')),
      radio('R1', 'A'),
      nano('B', RECEIVER(), spiPins('B')),
      radio('R2', 'B', { vcc: 'nowhere' }),
    ]);
    expect(radioMessages[0]).toMatchObject({ lost: 'unpowered' });
  });

  it('5 V on VCC is a Fault', () => {
    expect(supplyFaults(nrf24l01, 'vcc', 5)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(nrf24l01, 'vcc', -3.3)).toContainEqual(REVERSED);
    expect(supplyFaults(nrf24l01, 'vcc', 3.3)).toEqual([]);
  });
});

const BT = (role: 'slave' | 'master', pairName = 'HC-05'): Part['settings'] => ({ role, pairName });
const bt = (id: string, board: string, settings: Part['settings'], pins = {}): Part => ({
  id,
  definition: hc05,
  pins: { gnd: '0', vcc: `${board}5v`, rxd: `${board}tx`, txd: `${board}rx`, ...pins },
  settings,
});

const ECHO_SEND = `void setup() {
  Serial.begin(9600);
}
void loop() {
  Serial.print("hi");
  delay(200);
}
`;
const ECHO_READ = `void setup() {
  Serial.begin(9600);
}
void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'h') digitalWrite(13, HIGH);
  }
}
`;

describe('HC-05 Radio link (#223, #247)', () => {
  const uart = (b: string) => ({ D1: `${b}tx`, D0: `${b}rx` });

  it('links a master and a slave with the same pair name', () => {
    const { radioMessages, state } = run(
      [
        nano('A', ECHO_SEND, uart('A')),
        bt('H1', 'A', BT('master')),
        nano('B', ECHO_READ, { ...uart('B'), D13: 'led' }),
        bt('H2', 'B', BT('slave')),
      ],
      0.6,
    );
    expect(radioMessages.some((m) => m.type === 'radio' && m.to[0] === 'H2')).toBe(true);
    expect(state?.H1?.linked).toBe(true);
  });

  it('a different pair name loses the text', () => {
    const { radioMessages } = run(
      [
        nano('A', ECHO_SEND, uart('A')),
        bt('H1', 'A', BT('master', 'ROBOT')),
        nano('B', ECHO_READ, uart('B')),
        bt('H2', 'B', BT('slave')),
      ],
      0.6,
    );
    expect(radioMessages[0]).toMatchObject({ lost: 'pairName' });
  });

  it('talks to the pretend phone, both ways', () => {
    const parts = [nano('A', ECHO_SEND, uart('A')), bt('H1', 'A', { phone: true })];
    const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
    sim.advance(0.5);
    expect(
      (sim as unknown as { digital: { bus: BusHub } }).digital.bus.radio.phoneInbox[0]?.text,
    ).toBe('hi');
  });
});
