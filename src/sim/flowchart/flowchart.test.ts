import { describe, expect, it } from 'vitest';
import {
  blockForLine,
  blocksOf,
  buildCFlow,
  callTarget,
  chartForLine,
  MAX_OPEN_DEPTH,
  type DecisionBlock,
  type FlowBlock,
  type FlowChart,
  type CProgramFlow,
} from '.';

/** The Flow chart of a Program (#189). */

function flowOf(source: string): CProgramFlow {
  const result = buildCFlow(source);
  if (!result.ok) throw new Error(result.errors.map((e) => e.message).join('; '));
  return result.flow;
}

/** A compact picture of blocks: kind, text and branches, for whole-shape checks. */
type Shape =
  | string
  | { readonly decision: string; readonly branches: Readonly<Record<string, readonly Shape[]>> };

function shape(blocks: readonly FlowBlock[]): Shape[] {
  return blocks.map((b) =>
    b.kind === 'decision'
      ? {
          decision: b.text,
          branches: Object.fromEntries(
            b.branches.map((br) => [
              br.label === 'case' ? `case ${br.values!.join(', ')}` : br.label,
              shape(br.blocks),
            ]),
          ),
        }
      : b.kind === 'jump'
        ? `${b.construct}: ${b.text}`
        : b.text,
  );
}

const BLINK = `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}
`;

const CONTROL = `int count = 0;
void setup() {
  Serial.begin(9600);
}
void loop() {
  if (count > 3) {
    count = 0;
  } else {
    count++;
  }
  while (count < 2)
    count += 1;
  for (int i = 0; i < 3; i++) {
    if (i == 1)
      continue;
    Serial.println(i);
  }
  switch (count) {
    case 0:
    case 1:
      Serial.println("low");
      break;
    case 2:
      Serial.println("two");
      break;
    default:
      return;
  }
  do {
    count--;
  } while (count > 0);
}
`;

describe('Flow chart (#189)', () => {
  it('draws one chart for setup and one for loop', () => {
    const flow = flowOf(BLINK);
    expect(flow.setup.heading).toBe('void setup()');
    expect(flow.loop.heading).toBe('void loop()');
    expect(flow.setup.lines).toEqual({ from: 1, to: 3 });
    expect(flow.loop.lines).toEqual({ from: 5, to: 10 });
    expect(shape(flow.setup.blocks)).toEqual(['pinMode(LED_BUILTIN, OUTPUT);']);
    expect(shape(flow.loop.blocks)).toEqual([
      'digitalWrite(LED_BUILTIN, HIGH);',
      'delay(1000);',
      'digitalWrite(LED_BUILTIN, LOW);',
      'delay(1000);',
    ]);
  });

  it('[unit] if/else, while, for and switch give the expected blocks and branches', () => {
    const flow = flowOf(CONTROL);
    expect(shape(flow.loop.blocks)).toEqual([
      { decision: 'if (count > 3)', branches: { yes: ['count = 0;'], no: ['count++;'] } },
      { decision: 'while (count < 2)', branches: { yes: ['count += 1;'], no: [] } },
      {
        decision: 'for (int i = 0; i < 3; i++)',
        branches: {
          yes: [
            { decision: 'if (i == 1)', branches: { yes: ['continue: continue;'], no: [] } },
            'Serial.println(i);',
          ],
          no: [],
        },
      },
      {
        decision: 'switch (count)',
        branches: {
          'case 0, 1': ['Serial.println("low");', 'break: break;'],
          'case 2': ['Serial.println("two");', 'break: break;'],
          default: ['return: return;'],
        },
      },
      { decision: 'do … while (count > 0)', branches: { yes: ['count--;'], no: [] } },
    ]);
    const [ifBlock, whileBlock, forBlock, switchBlock, doBlock] = flow.loop
      .blocks as DecisionBlock[];
    expect(ifBlock!.construct).toBe('if');
    expect(ifBlock!.loop).toBe(false);
    expect(whileBlock!.loop).toBe(true);
    expect(forBlock!.loop).toBe(true);
    expect(switchBlock!.loop).toBe(false);
    expect(doBlock!.construct).toBe('doWhile');
    // A decision covers its bodies: the if runs from line 6 to its closing brace on line 10.
    expect(ifBlock!.lines).toEqual({ from: 6, to: 10 });
    expect(whileBlock!.lines).toEqual({ from: 11, to: 12 });
    expect(forBlock!.lines).toEqual({ from: 13, to: 17 });
    // A switch ends at its last statement.
    expect(switchBlock!.lines).toEqual({ from: 18, to: 27 });
    expect(doBlock!.lines).toEqual({ from: 29, to: 31 });
  });

  it('else if is a decision on the no branch', () => {
    const flow = flowOf(
      'void setup() {}\nvoid loop() {\n  int x = analogRead(A0);\n  if (x < 10) delay(1);\n  else if (x < 20) delay(2);\n  else delay(3);\n}\n',
    );
    expect(shape(flow.loop.blocks)).toEqual([
      'int x = analogRead(A0);',
      {
        decision: 'if (x < 10)',
        branches: {
          yes: ['delay(1);'],
          no: [{ decision: 'if (x < 20)', branches: { yes: ['delay(2);'], no: ['delay(3);'] } }],
        },
      },
    ]);
  });

  it('[unit] a call to a user function gives an expandable block; recursion does not open forever', () => {
    const flow = flowOf(`int countdown(int n) {
  if (n <= 0) return 0;
  return countdown(n - 1) + ping(n);
}
int ping(int n) {
  return pong(n);
}
int pong(int n) {
  return n > 1 ? ping(n - 1) : n;
}
void blinkTwice() {
  digitalWrite(13, HIGH);
  delay(100);
}
void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  blinkTwice();
  if (countdown(3) > 0) delay(1);
}
`);
    const [call, decision] = flow.loop.blocks;
    expect(call).toMatchObject({ kind: 'action', text: 'blinkTwice();', calls: ['blinkTwice'] });
    // The call opens to the function's own chart.
    const opened = callTarget(flow, 'blinkTwice', ['loop']);
    expect(opened?.type).toBe('chart');
    if (opened?.type === 'chart') {
      expect(shape(opened.chart.blocks)).toEqual(['digitalWrite(13, HIGH);', 'delay(100);']);
    }
    // A call in a decision's test is expandable too; built-in functions are not listed.
    expect(decision!.calls).toEqual(['countdown']);
    expect(flow.setup.blocks[0]!.calls).toEqual([]);

    // Opening every call, depth first, ends: a function already open is not opened again.
    let opens = 0;
    const recursive: string[] = [];
    const openAll = (chart: FlowChart, open: readonly string[]): void => {
      for (const block of blocksOf(chart.blocks)) {
        for (const name of block.calls) {
          const target = callTarget(flow, name, open);
          if (target?.type === 'chart') {
            opens += 1;
            openAll(target.chart, [...open, name]);
          } else if (target?.type === 'recursive') {
            recursive.push(name);
          }
        }
      }
    };
    openAll(flow.loop, ['loop']);
    expect(opens).toBe(4); // blinkTwice, countdown, ping, pong
    expect(recursive).toEqual(['countdown', 'ping']);
    expect(callTarget(flow, 'countdown', ['loop', 'countdown'])).toEqual({ type: 'recursive' });
    expect(callTarget(flow, 'nothing', [])).toBeNull();
    expect(
      callTarget(
        flow,
        'ping',
        Array.from({ length: MAX_OPEN_DEPTH }, (_, i) => `f${i}`),
      ),
    ).toEqual({ type: 'tooDeep' });
  });

  it('[unit] the running statement’s line maps to exactly one block', () => {
    const flow = flowOf(CONTROL);
    // Every line a statement starts on: the interpreter's statement markers.
    const statementLines = [3, 6, 7, 9, 11, 12, 13, 14, 15, 16, 18, 21, 22, 24, 25, 27, 29, 30];
    for (const line of statementLines) {
      const chart = chartForLine(flow, line)!;
      const matches = [...blocksOf(chart.blocks)].filter((b) => b.line === line);
      expect(matches, `line ${line}`).toHaveLength(1);
      expect(blockForLine(chart, line)).toBe(matches[0]);
    }
    // Lines with no statement (braces, labels, globals) map to no block.
    for (const line of [1, 2, 4, 5, 8, 10, 17, 19, 20, 23, 26, 28, 31, 32]) {
      const chart = chartForLine(flow, line);
      expect(chart ? blockForLine(chart, line) : null, `line ${line}`).toBeNull();
    }
    // Two statements on one line: the first in document order is the block.
    const shared = flowOf(
      'void setup() {}\nvoid loop() {\n  digitalWrite(13, 1); delay(5);\n  for (;;) delay(1);\n}\n',
    );
    expect(blockForLine(shared.loop, 3)?.text).toBe('digitalWrite(13, 1);');
    expect(blockForLine(shared.loop, 4)?.kind).toBe('decision');
  });

  it('every block has a unique id', () => {
    const flow = flowOf(CONTROL);
    const ids = [...flow.functions.values()].flatMap((c) =>
      [...blocksOf(c.blocks)].map((b) => b.id),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('long statements are shortened', () => {
    const flow = flowOf(
      `void setup() {}\nvoid loop() {\n  long total = 1000L + 2000L + 3000L + 4000L + 5000L + 6000L + 7000L + 8000L;\n}\n`,
    );
    const text = flow.loop.blocks[0]!.text;
    expect(text.length).toBeLessThanOrEqual(60);
    expect(text.endsWith('…')).toBe(true);
  });

  it('a Program that does not compile gives its errors instead of a chart', () => {
    const result = buildCFlow('void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}\n');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]).toMatchObject({ code: 'syntax', line: 3 });
  });
});
