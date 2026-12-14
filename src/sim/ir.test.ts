import { describe, expect, it } from 'vitest';
import {
  definitions,
  IR_REMOTE_KEYS,
  irReceiver,
  irRemote,
  microcontroller,
  NEC,
  picoBoard,
  PI_BOOT_TIME,
  piBoard,
  type ElectricalElement,
} from '../model';
import { necBits, necMarks, NecDecoder, type NecFrame } from './ir';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { Run } from './run';
import { TransientSimulation } from './transient';

/** IR remote and IR receiver on the Bench (#234, ADR-0084, ADR-0091). */

const infraredLed = definitions.component('infrared-led')!;

const keyIndex = (id: string) => IR_REMOTE_KEYS.findIndex((k) => k.id === id);

const remote = (settings: Record<string, number> = {}): Part => ({
  id: 'remote',
  definition: irRemote,
  pins: {},
  settings,
});

const receiver = (id = 'rx', settings: Record<string, boolean> = {}, vcc = '5v'): Part => ({
  id,
  definition: irReceiver,
  pins: { out: `${id}_out`, gnd: '0', vcc },
  settings,
});

const supply = (volts = 5, node = '5v'): ElectricalElement => V(`V_${node}`, node, '0', volts);

/** OUT's edges (time, level) from the event log. */
function outEdges(sim: TransientSimulation, id = 'rx'): { time: number; high: boolean }[] {
  return sim.digitalEvents
    .filter((e) => e.block === `${id}/receiver` && e.signal === 'out:out')
    .map((e) => ({ time: e.time, high: e.value === 'high' }));
}

/** Decodes a receiver's OUT edges as a board would. */
function decode(edges: readonly { time: number; high: boolean }[]): NecFrame[] {
  const heard: NecFrame[] = [];
  const decoder = new NecDecoder((f) => heard.push(f));
  for (const e of edges) decoder.edge(e.high, e.time);
  return heard;
}

describe('NEC encoding and decoding', () => {
  it('puts the address, its inverse, the command and its inverse lowest bit first', () => {
    expect(necBits(0x00, 0x45).toString(16)).toBe('ba45ff00');
    expect(necBits(0x1234, 0x07).toString(16)).toBe('f8071234');
  });

  it('a message is a 9 ms leader, a 4.5 ms space, then 33 marks of 562.5 µs', () => {
    const marks = necMarks(0, 0, 0x45);
    expect(marks).toHaveLength(34);
    expect(marks[0]).toEqual([0, NEC.leaderMark]);
    expect(marks[1]![0]).toBeCloseTo(NEC.leaderMark + NEC.leaderSpace, 9);
    for (const [s, e] of marks.slice(1)) expect(e - s).toBeCloseTo(NEC.bitMark, 9);
  });

  it('decodes its own marks back, and an extended 16-bit address', () => {
    for (const [address, command, expected] of [
      [0x00, 0x45, 0x00],
      [0x1234, 0x07, 0x1234],
    ] as const) {
      const edges = necMarks(0.01, address, command).flatMap(([s, e]) => [
        { time: s, high: false },
        { time: e, high: true },
      ]);
      const [frame] = decode([{ time: 0, high: true }, ...edges]);
      expect(frame).toMatchObject({ type: 'frame', address: expected, command, badCommand: false });
    }
  });
});

describe('IR remote to IR receiver (#234)', () => {
  it('a held key drives OUT with the active-low NEC pulse train, then repeat codes', () => {
    const sim = new TransientSimulation(partsNetlist([remote(), receiver()], [supply()]), {
      sampleInterval: 1e-3,
    });
    sim.advance(0.01);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: keyIndex('ok') });
    sim.advance(0.25);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: -1 });
    sim.advance(0.45);
    expect(sim.result.status).toBe('ok');
    const edges = outEdges(sim);
    // Idles HIGH from power-up.
    expect(edges[0]).toMatchObject({ high: true });
    const lows = edges.filter((e) => !e.high);
    const leader = lows[0]!;
    const leaderEnd = edges.find((e) => e.high && e.time > leader.time)!;
    expect(leaderEnd.time - leader.time).toBeCloseTo(NEC.leaderMark, 4);
    const frames = decode(edges);
    expect(frames[0]).toMatchObject({ type: 'frame', address: 0, command: 0x15 });
    // Held to 260 ms: repeat codes at 108 and 216 ms after the frame's start.
    expect(frames.slice(1)).toEqual([{ type: 'repeat' }, { type: 'repeat' }]);
    // Let go: nothing more.
    expect(edges.at(-1)!.high).toBe(true);
  });

  it('the address Setting is sent, and a covered or unpowered receiver hears nothing', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          remote({ irAddress: 0x20 }),
          receiver('rx'),
          receiver('hid', { covered: true }),
          receiver('off', {}, 'nothing'),
        ],
        [supply()],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.005);
    sim.apply({
      type: 'stimulus',
      component: 'remote',
      stimulus: 'key',
      value: keyIndex('digit5'),
    });
    sim.advance(0.02);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: -1 });
    sim.advance(0.15);
    expect(decode(outEdges(sim, 'rx'))).toEqual([
      expect.objectContaining({ type: 'frame', address: 0x20, command: 0x1c }),
    ]);
    expect(outEdges(sim, 'hid').filter((e) => !e.high)).toEqual([]);
    expect(outEdges(sim, 'off')).toEqual([]);
  });
});

// ---- boards: IRremote in C, ir_rx and ir_tx in Python ---------------------------------

const serialText = (sim: TransientSimulation) =>
  sim
    .takeMessages()
    .messages.map((m) => (m.type === 'serial' ? m.text : ''))
    .join('');

const errors = (sim: TransientSimulation) =>
  sim.takeMessages().messages.filter((m) => m.type === 'error');

const nano = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const RECEIVE_C = `#include <IRremote.hpp>
void setup() {
  Serial.begin(9600);
  IrReceiver.begin(2, ENABLE_LED_FEEDBACK);
}
void loop() {
  if (IrReceiver.decode()) {
    if (IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT) {
      Serial.println("repeat");
    } else {
      Serial.print(IrReceiver.decodedIRData.protocol == NEC ? "NEC " : "? ");
      Serial.print(IrReceiver.decodedIRData.address, HEX);
      Serial.print(" ");
      Serial.println(IrReceiver.decodedIRData.command, HEX);
      IrReceiver.printIRResultShort(&Serial);
    }
    IrReceiver.resume();
  }
}
`;

const SEND_C = `#include <IRremote.hpp>
void setup() {
  IrSender.begin(3);
  delay(10);
  IrSender.sendNEC(0x12, 0x34, 0);
}
void loop() {}
`;

describe('C IRremote (#234)', () => {
  it('IrReceiver decodes a remote key from the receiver on pin 2, then its repeat codes', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [remote(), receiver('rx', {}, '5v'), nano('mcu', RECEIVE_C, { D2: 'rx_out' })],
        [supply()],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.02);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: keyIndex('power') });
    sim.advance(0.15);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: -1 });
    sim.advance(0.35);
    const messages = sim.takeMessages().messages;
    expect(messages.filter((m) => m.type === 'error')).toEqual([]);
    const text = messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');
    expect(text.split(/\r?\n/)).toEqual([
      'NEC 0 45',
      'Protocol=NEC Address=0x0 Command=0x45 Raw-Data=0xBA45FF00 32 bits LSB first',
      'repeat',
      '',
    ]);
  });

  it('IrReceiver on the wrong pin hears nothing', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [remote(), receiver('rx', {}, '5v'), nano('mcu', RECEIVE_C, { D3: 'rx_out' })],
        [supply()],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.02);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: keyIndex('ok') });
    sim.advance(0.1);
    expect(serialText(sim)).toBe('');
    expect(sim.blockReport('mcu/mcu')).toMatchObject({ irReceivePin: 2 });
  });

  it('IrSender.sendNEC through an infrared LED reaches another board: board-to-board IR', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          nano('tx', SEND_C, { D3: 'tx3' }),
          { id: 'led', definition: infraredLed, pins: { anode: 'led_a', cathode: '0' } },
          receiver('rx', {}, '5v'),
          nano('mcu', RECEIVE_C, { D2: 'rx_out' }),
        ],
        [supply(), R('R1', 'tx3', 'led_a', 220)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.15);
    const messages = sim.takeMessages().messages;
    expect(messages.filter((m) => m.type === 'error')).toEqual([]);
    expect(messages.map((m) => (m.type === 'serial' ? m.text : '')).join('')).toContain(
      'NEC 12 34',
    );
  });

  it('an infrared LED lit steadily is not an IR message, and one wired backwards sends nothing', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          nano('tx', SEND_C, { D3: 'tx3' }),
          { id: 'led', definition: infraredLed, pins: { anode: '0', cathode: 'led_k' } },
          { id: 'steady', definition: infraredLed, pins: { anode: 'st_a', cathode: '0' } },
          receiver('rx', {}, '5v'),
        ],
        [supply(), R('R1', 'tx3', 'led_k', 220), R('R2', '5v', 'st_a', 220)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.15);
    expect(errors(sim)).toEqual([]);
    expect(outEdges(sim).filter((e) => !e.high)).toEqual([]);
  });
});

const PICO_GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);

const pico = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: picoBoard,
  pins: { ...PICO_GROUNDS, '3V3': '3v3', ...pins },
  program,
  programLanguage: 'python',
});

const RECEIVE_PY = `from machine import Pin
from ir_rx.nec import NEC_8
from ir_rx.print_error import print_error
import time

def heard(data, addr, ctrl):
    if data == NEC_8.REPEAT:
        print("repeat", addr)
    else:
        print("key", hex(data), "from", addr)

ir = NEC_8(Pin(16, Pin.IN), heard)
ir.error_function(print_error)
while True:
    time.sleep(0.01)
`;

describe('Python ir_rx and ir_tx on the Pico-style board (#234)', () => {
  it('NEC_8 calls back with the command and address, then REPEAT while the key is held', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          remote({ irAddress: 7 }),
          receiver('rx', {}, '3v3'),
          pico('pico', RECEIVE_PY, { GP16: 'rx_out' }),
        ],
        [supply(3.3, '3v3')],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.02);
    sim.apply({
      type: 'stimulus',
      component: 'remote',
      stimulus: 'key',
      value: keyIndex('digit3'),
    });
    sim.advance(0.15);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: -1 });
    sim.advance(0.35);
    const messages = sim.takeMessages().messages;
    expect(messages.filter((m) => m.type === 'error')).toEqual([]);
    const text = messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');
    expect(text.trim().split(/\r?\n/)).toEqual(['key 0x5e from 7', 'repeat 7']);
  });

  it('ir_tx NEC(pin).transmit reaches a C board through an infrared LED', () => {
    const sendPy = `from machine import Pin
from ir_tx.nec import NEC
import time
nec = NEC(Pin(17, Pin.OUT, value=0))
time.sleep(0.01)
nec.transmit(0x01, 0x42)
`;
    const sim = new TransientSimulation(
      partsNetlist(
        [
          pico('pico', sendPy, { GP17: 'tx17' }),
          { id: 'led', definition: infraredLed, pins: { anode: 'led_a', cathode: '0' } },
          receiver('rx', {}, '5v'),
          nano('mcu', RECEIVE_C, { D2: 'rx_out' }),
        ],
        [supply(), supply(3.3, '3v3'), R('R1', 'tx17', 'led_a', 100)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.15);
    const messages = sim.takeMessages().messages;
    expect(messages.filter((m) => m.type === 'error')).toEqual([]);
    expect(messages.map((m) => (m.type === 'serial' ? m.text : '')).join('')).toContain('NEC 1 42');
  });
});

describe('Python ir_rx and ir_tx on the Pi-style board (#234)', () => {
  it('NEC_8 takes a GPIO number and calls back with the key', () => {
    const program = `from ir_rx.nec import NEC_8
import time

def heard(data, addr, ctrl):
    print("key", data)

ir = NEC_8(17, heard)
while True:
    time.sleep(0.05)
`;
    const grounds = Object.fromEntries(
      ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
    );
    const sim = new TransientSimulation(
      partsNetlist(
        [
          remote(),
          receiver('rx', {}, '3v3'),
          { id: 'pi', definition: piBoard, pins: { ...grounds, GPIO17: 'rx_out' }, program },
        ],
        [supply(3.3, '3v3')],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(PI_BOOT_TIME + 0.05);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: keyIndex('ok') });
    sim.advance(PI_BOOT_TIME + 0.13);
    sim.apply({ type: 'stimulus', component: 'remote', stimulus: 'key', value: -1 });
    sim.advance(PI_BOOT_TIME + 0.3);
    const messages = sim.takeMessages().messages;
    expect(messages.filter((m) => m.type === 'error')).toEqual([]);
    expect(
      messages
        .map((m) => (m.type === 'serial' ? m.text : ''))
        .join('')
        .trim(),
    ).toBe('key 21');
  });

  it('ir_tx NEC(pin).transmit takes a GPIO number and reaches a C board through an infrared LED', () => {
    const program = `from ir_tx.nec import NEC
import time
nec = NEC(17)
time.sleep(0.01)
nec.transmit(0x01, 0x42)
`;
    const grounds = Object.fromEntries(
      ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
    );
    const sim = new TransientSimulation(
      partsNetlist(
        [
          { id: 'pi', definition: piBoard, pins: { ...grounds, GPIO17: 'tx17' }, program },
          { id: 'led', definition: infraredLed, pins: { anode: 'led_a', cathode: '0' } },
          receiver('rx', {}, '5v'),
          nano('mcu', RECEIVE_C, { D2: 'rx_out' }),
        ],
        [supply(), R('R1', 'tx17', 'led_a', 100)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(PI_BOOT_TIME + 0.15);
    const messages = sim.takeMessages().messages;
    expect(messages.filter((m) => m.type === 'error')).toEqual([]);
    expect(messages.map((m) => (m.type === 'serial' ? m.text : '')).join('')).toContain('NEC 1 42');
  });
});

describe('IR receiver ratings (#234)', () => {
  const powered = (volts: number, reversed = false) => {
    const pins = reversed
      ? { out: 'rx_out', gnd: 'v', vcc: '0' }
      : { out: 'rx_out', gnd: '0', vcc: 'v' };
    const run = new Run(
      partsNetlist([{ id: 'rx', definition: irReceiver, pins }], [V('V', 'v', '0', volts)]),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    return run;
  };

  it('works from a 3.3 V or 5 V supply with no Fault', () => {
    expect(powered(3.3).faults).toEqual([]);
    expect(powered(5).faults).toEqual([]);
  });

  it('is damaged above 6 V, and a Fault says so when its supply is reversed', () => {
    const high = powered(9);
    expect(high.faults.some((f) => f.kind === 'overVoltage' && f.severity === 'damage')).toBe(true);
    expect(high.isDamaged('rx')).toBe(true);
    const reversed = powered(5, true);
    expect(reversed.faults.some((f) => f.kind === 'overVoltage' && f.values.reverse === true)).toBe(
      true,
    );
  });
});
