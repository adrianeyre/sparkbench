import { describe, expect, it } from 'vitest';
import { buildPythonFlow } from './build-python';
import { buildCFlow } from './c';
import { blockForLine, callTarget } from './query';

/** The Flow chart of a Program of several files (#224, #255, ADR-0083). */

describe('the Flow chart across files', () => {
  it('[unit] C: a function in another .cpp file has its own chart, in its own file and lines', () => {
    const result = buildCFlow([
      {
        name: 'main.cpp',
        text: '#include "blink.h"\nvoid setup() {}\nvoid loop() {\n  blink(3);\n}\n',
      },
      { name: 'blink.h', text: 'void blink(int times);\n' },
      {
        name: 'blink.cpp',
        text: 'void blink(int times) {\n  for (int i = 0; i < times; i++) {\n    delay(100);\n  }\n}\n',
      },
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { flow } = result;
    expect(flow.loop.file).toBeUndefined();
    expect(flow.loop.blocks[0]).toMatchObject({ line: 4, calls: ['blink'] });
    const blink = flow.functions.get('blink')!;
    expect(blink).toMatchObject({ file: 2, lines: { from: 1, to: 5 } });
    expect(blink.blocks[0]).toMatchObject({
      kind: 'decision',
      line: 2,
      text: expect.stringContaining('for'),
    });
    expect(blockForLine(blink, 3)?.text).toBe('delay(100);');
    expect(callTarget(flow, 'blink', ['loop'])).toMatchObject({ type: 'chart' });
  });

  it('[unit] C: a Program that does not compile gives its errors, by file', () => {
    const result = buildCFlow([
      { name: 'main.cpp', text: 'void setup() {}\nvoid loop() {}\n' },
      { name: 'more.cpp', text: 'int x = ;\n' },
    ]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]).toMatchObject({ file: 'more.cpp', line: 1 });
  });

  it('[unit] Python: functions in a module are charted under the module name and opened from calls', () => {
    const result = buildPythonFlow([
      {
        name: 'main.py',
        text: 'import mylib\nfrom mylib import twice\n\nmylib.blink(2)\ntwice()\n',
      },
      {
        name: 'mylib.py',
        text: 'def blink(n):\n    for i in range(n):\n        pass\n\ndef twice():\n    blink(2)\n',
      },
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { flow } = result;
    expect([...flow.functions.keys()].sort()).toEqual(['mylib.blink', 'mylib.twice']);
    expect(blockForLine(flow.main, 4)?.calls).toEqual(['mylib.blink']);
    expect(blockForLine(flow.main, 5)?.calls).toEqual(['mylib.twice']);
    const twice = flow.functions.get('mylib.twice')!;
    expect(twice).toMatchObject({ file: 1, lines: { from: 5, to: 6 }, heading: 'def twice()' });
    // Inside mylib.py, its own blink().
    expect(blockForLine(twice, 6)?.calls).toEqual(['mylib.blink']);
    expect(flow.functions.get('mylib.blink')!.blocks[0]).toMatchObject({
      line: 2,
      kind: 'decision',
    });
  });

  it('[unit] Python: an error in a module comes back with its file', () => {
    const result = buildPythonFlow([
      { name: 'main.py', text: 'import mylib\n' },
      { name: 'mylib.py', text: 'def f(:\n' },
    ]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]?.file).toBe('mylib.py');
  });
});
