import { describe, expect, it } from 'vitest';
import type { BoardHost } from './board-libraries';
import { i2sHost, noI2sProblems, type I2sController, type I2sFormat } from './i2s';
import { fakeHub, testI2sDevice } from './testing/field-bus';

const board: I2sController = {
  block: 'mcu',
  component: 'mcu',
  bclk: 'BCLK',
  ws: 'WS',
  dout: 'DOUT',
  din: 'DIN',
  gnd: '0',
  high: 3.3,
};
const MONO16: I2sFormat = { rate: 16_000, bits: 16, channels: 1 };
const STEREO16: I2sFormat = { rate: 44_100, bits: 16, channels: 2 };

describe('I2S bus (#270)', () => {
  it('a microphone sends its samples on its slot: a mono read takes the left one', () => {
    const { hub } = fakeHub();
    hub.i2s.add(testI2sDevice('mic', 'microphone', { level: 0.5 }));
    const problems = noI2sProblems();
    const samples = hub.i2s.read(board, MONO16, 4, 0, problems);
    expect(samples).toEqual([16384, 16384, 16384, 16384]);
    expect(problems).toEqual(noI2sProblems());
  });

  it('two microphones, left and right, make a stereo read', () => {
    const { hub } = fakeHub();
    hub.i2s.add(testI2sDevice('l', 'microphone', { level: 0.25, channel: 'left' }));
    hub.i2s.add(testI2sDevice('r', 'microphone', { level: -0.5, channel: 'right' }));
    const samples = hub.i2s.read(board, STEREO16, 2, 0, noI2sProblems());
    expect(samples).toEqual([8192, -16383, 8192, -16383]);
  });

  it('a mono read from a microphone on the right slot hears silence', () => {
    const { hub } = fakeHub();
    hub.i2s.add(testI2sDevice('mic', 'microphone', { channel: 'right' }));
    const problems = noI2sProblems();
    expect(hub.i2s.read(board, MONO16, 2, 0, problems)).toEqual([0, 0]);
    expect(problems.channel).toBe(true);
  });

  it('samples written reach the amplifier on its channel, and the page as audio', () => {
    const { hub } = fakeHub();
    const amp = testI2sDevice('amp', 'amplifier', { channel: 'right' });
    hub.i2s.add(amp);
    const n = hub.i2s.write(board, STEREO16, [32767, -32767, 0, 16384], 0.1, noI2sProblems());
    expect(n).toBe(1);
    expect(amp.played[0]).toBeCloseTo(-1);
    expect(amp.played[1]).toBeCloseTo(0.5, 3);
    const [audio] = hub.takeAudio();
    expect(audio).toMatchObject({ component: 'amp', time: 0.1, rate: 44_100 });
    expect(audio!.samples).toHaveLength(2);
  });

  it("an amplifier on 'mix' plays the average of left and right", () => {
    const { hub } = fakeHub();
    const amp = testI2sDevice('amp', 'amplifier', { channel: 'mix' });
    hub.i2s.add(amp);
    hub.i2s.write(board, STEREO16, [32767, 0], 0, noI2sProblems());
    expect(amp.played[0]).toBeCloseTo(0.5);
  });

  it('BCLK and WS swapped: nothing gets through', () => {
    const { hub } = fakeHub();
    const amp = testI2sDevice('amp', 'amplifier', { bclk: 'WS', ws: 'BCLK' });
    hub.i2s.add(amp);
    const problems = noI2sProblems();
    expect(hub.i2s.write(board, MONO16, [1000], 0, problems)).toBe(0);
    expect(problems.clocksSwapped).toBe(true);
    expect(amp.played).toEqual([]);
  });

  it("a microphone's SD on the board's data-out is the wrong direction", () => {
    const { hub } = fakeHub();
    hub.i2s.add(testI2sDevice('mic', 'microphone', { data: 'DOUT' }));
    const problems = noI2sProblems();
    hub.i2s.write(board, MONO16, [1000], 0, problems);
    expect(problems.direction).toBe(true);
  });

  it('needs a common ground and a rate the device works at', () => {
    const { hub } = fakeHub();
    hub.i2s.add(testI2sDevice('a', 'amplifier', { gnd: 'x' }));
    hub.i2s.add(testI2sDevice('m', 'microphone', { rates: [8000, 48_000] }));
    const problems = noI2sProblems();
    hub.i2s.write(board, MONO16, [1], 0, problems);
    hub.i2s.read(board, { rate: 96_000, bits: 16, channels: 1 }, 1, 0, problems);
    expect(problems.noGround).toBe(true);
    expect(problems.rate).toBe(true);
  });

  it('nothing on the data Pin reads 0 and is flagged', () => {
    const { hub } = fakeHub();
    const problems = noI2sProblems();
    expect(hub.i2s.read(board, MONO16, 3, 0, problems)).toEqual([0, 0, 0]);
    expect(problems.noDevice).toBe(true);
  });

  it('traces each message with its samples for the analyser', () => {
    const { hub } = fakeHub();
    hub.i2s.add(testI2sDevice('amp', 'amplifier'));
    hub.i2s.write(board, MONO16, [1, 2, 3], 0.5, noI2sProblems());
    const [trace] = hub.takeTraces();
    expect(trace).toMatchObject({
      kind: 'i2s',
      time: 0.5,
      nets: { bclk: 'BCLK', ws: 'WS', data: 'DOUT' },
      i2s: { bits: 16, channels: 1, samples: [1, 2, 3] },
    });
    expect(trace!.bitTime).toBeCloseTo(1 / (16_000 * 32));
  });
});

describe("a board's I2S host (#270)", () => {
  function host() {
    const { hub } = fakeHub();
    const nets: Record<string, string> = { '26': 'BCLK', '25': 'WS', '22': 'DOUT', '33': 'DIN' };
    const board = {
      component: 'mcu',
      block: 'mcu',
      profile: { logicVoltage: 3.3 },
      bus: hub,
      gnd: '0',
      node: (pin: string) => nets[pin],
      drivePin: () => undefined,
    } as unknown as BoardHost;
    return { hub, i2s: i2sHost(board) };
  }

  it('writes take their time at the rate, back to back, and reach the amplifier', () => {
    const { hub, i2s } = host();
    const amp = testI2sDevice('amp', 'amplifier');
    hub.i2s.add(amp);
    expect(i2s.write(0, [1], 0)).toBeNull();
    expect(i2s.begin(0, { bclk: '26', ws: '25', dout: '22' }, MONO16, 0)).toBe(true);
    expect(i2s.write(0, new Array<number>(1600).fill(0), 0)).toBeCloseTo(0.1);
    // Written again straight away: it queues after the first block.
    expect(i2s.write(0, new Array<number>(1600).fill(0), 0)).toBeCloseTo(0.2);
    expect(amp.played).toHaveLength(3200);
    expect(i2s.report()).toEqual({});
  });

  it('reads come back when the last sample has arrived', () => {
    const { hub, i2s } = host();
    hub.i2s.add(testI2sDevice('mic', 'microphone', { level: 1 }));
    i2s.begin(0, { bclk: '26', ws: '25', din: '33' }, MONO16, 0);
    const r = i2s.read(0, 160, 0.5)!;
    expect(r.readyAt).toBeCloseTo(0.51);
    expect(r.samples).toHaveLength(160);
    expect(r.samples[0]).toBe(32767);
  });

  it('reports what went wrong for the Diagnoses, and forgets it at reset', () => {
    const { i2s } = host();
    i2s.begin(0, { bclk: '26', ws: '25', din: '33' }, MONO16, 0);
    i2s.read(0, 1, 0);
    expect(i2s.report()).toEqual({ i2sNoDevice: true });
    i2s.reset();
    expect(i2s.report()).toEqual({});
    expect(i2s.format(0)).toBeNull();
  });

  it("won't begin on a clock Pin the board doesn't have", () => {
    const { i2s } = host();
    expect(i2s.begin(0, { bclk: '99', ws: '25' }, MONO16, 0)).toBe(false);
  });
});
