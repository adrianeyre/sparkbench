import { describe, expect, it } from 'vitest';
import { blockForLine, blocksOf, callTarget, chartForLine, type FlowBlock } from './index';
import { buildPythonFlow } from './build-python';
import type { PythonProgramFlow } from './types';

/** The Flow chart of a Python Program (#177, #189, ADR-0070). */

function flowOf(source: string): PythonProgramFlow {
  const result = buildPythonFlow(source);
  if (!result.ok) throw new Error(result.errors.map((e) => e.message).join('; '));
  return result.flow;
}

/** Each block's text, with a decision's branches nested under it. */
function shape(blocks: readonly FlowBlock[]): unknown[] {
  return blocks.map((b) =>
    b.kind === 'decision'
      ? { [b.text]: Object.fromEntries(b.branches.map((br) => [br.label, shape(br.blocks)])) }
      : b.text,
  );
}

const PROGRAM = `from machine import Pin
import time

led = Pin(25, Pin.OUT)

def blink(times):
    for i in range(times):
        led.toggle()
        time.sleep(0.1)

while True:
    if led.value():  # on
        blink(2)
    elif time.ticks_ms() > 100:
        led.on()
    else:
        pass
    time.sleep(0.5)
`;

describe('the Flow chart of a Python Program (#177)', () => {
  it('[unit] draws the module from the top, with if/elif/else, while and for as decisions', () => {
    const flow = flowOf(PROGRAM);
    expect(flow.language).toBe('python');
    expect(flow.main.lines).toEqual({ from: 1, to: 19 });
    expect(shape(flow.main.blocks)).toEqual([
      'from machine import Pin',
      'import time',
      'led = Pin(25, Pin.OUT)',
      {
        'while True': {
          yes: [
            {
              'if led.value()': {
                yes: ['blink(2)'],
                no: [{ 'elif time.ticks_ms() > 100': { yes: ['led.on()'], no: [] } }],
              },
            },
            'time.sleep(0.5)',
          ],
          no: [],
        },
      },
    ]);
    const loop = flow.main.blocks[3]!;
    expect(loop.kind === 'decision' && loop.loop).toBe(true);
    expect(loop.lines).toEqual({ from: 11, to: 18 });
  });

  it('a def is its own chart, opened from the calls to it', () => {
    const flow = flowOf(PROGRAM);
    expect([...flow.functions.keys()]).toEqual(['blink']);
    const blink = flow.functions.get('blink')!;
    expect(blink.heading).toBe('def blink(times)');
    expect(blink.lines).toEqual({ from: 6, to: 9 });
    expect(shape(blink.blocks)).toEqual([
      { 'for i in range(times)': { yes: ['led.toggle()', 'time.sleep(0.1)'], no: [] } },
    ]);
    const call = [...blocksOf(flow.main.blocks)].find((b) => b.text === 'blink(2)')!;
    expect(call.calls).toEqual(['blink']);
    expect(callTarget(flow, 'blink', ['__main__'])).toEqual({ type: 'chart', chart: blink });
    expect(chartForLine(flow, 8)).toBe(blink);
  });

  it('finds the block a running line belongs to', () => {
    const flow = flowOf(PROGRAM);
    expect(blockForLine(flow.main, 13)?.text).toBe('blink(2)');
    expect(blockForLine(flow.main, 14)?.kind).toBe('decision');
    // A line inside the def has no block in the module's chart.
    expect(blockForLine(flow.main, 8)).toBeNull();
  });

  it('a Program that does not parse gives its errors instead', () => {
    const result = buildPythonFlow('while True\n    pass\n');
    expect(result.ok).toBe(false);
  });
});
