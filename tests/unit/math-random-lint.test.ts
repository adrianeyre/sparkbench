import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

/**
 * Math.random is banned in src/model and src/sim: all randomness comes from the
 * seeded PRNG in src/sim/prng.ts so results are deterministic (ADR-0003).
 */
const eslint = new ESLint({ cwd: new URL('../..', import.meta.url).pathname });

async function ruleIds(filePath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((m) => m.ruleId ?? 'parse-error');
}

describe('Math.random lint rule', () => {
  it.each([
    'src/sim/engine.ts',
    'src/sim/worker/runner.ts',
    'src/model/ids.ts',
    'src/model/netlist/x.ts',
  ])('fails the lint on Math.random in %s', async (file) => {
    expect(await ruleIds(file, 'export const x = Math.random();\n')).toContain(
      'no-restricted-properties',
    );
  });

  it('allows Math.random outside src/model and src/sim', async () => {
    expect(await ruleIds('src/ui/x.ts', 'export const x = Math.random();\n')).toEqual([]);
  });
});
