import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

/**
 * Lints small snippets as if they lived in each app folder, to prove the
 * module-boundary rules in eslint.config.js (table in src/README.md).
 */
const eslint = new ESLint({ cwd: new URL('../..', import.meta.url).pathname });

async function boundaryErrors(filePath: string, code: string) {
  const [result] = await eslint.lintText(`${code}\nexport {};\n`, { filePath });
  return (result?.messages ?? [])
    .filter((message) => message.ruleId === 'no-restricted-imports')
    .map((message) => message.message);
}

describe('module boundaries', () => {
  it.each([
    ['src/model/fixture.ts', "import 'three';"],
    ['src/model/fixture.ts', "import { mount } from 'svelte';"],
    ['src/model/fixture.ts', "import { writable } from 'svelte/store';"],
    ['src/model/fixture.ts', "import { x } from '../ui/thing';"],
    ['src/model/fixture.ts', "import { x } from '../sim/solver';"],
    ['src/model/deep/fixture.ts', "import { x } from '../../scene/camera';"],
    ['src/sim/fixture.ts', "import { x } from '../ui/thing';"],
    ['src/sim/fixture.ts', "import * as THREE from 'three';"],
    ['src/sim/fixture.ts', "import { x } from '../scene/thing';"],
    ['src/scene/fixture.ts', "import { x } from '../sim/solver';"],
    ['src/scene/fixture.ts', "import { x } from '../ui/thing';"],
    ['src/learning/fixture.ts', "import { solve } from '../sim/solver';"],
    ['src/learning/fixture.ts', "import { x } from '../scene/thing';"],
  ])('%s: `%s` is a boundary error', async (file, code) => {
    const errors = await boundaryErrors(file, code);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/Module boundary/);
  });

  it.each([
    ['src/sim/fixture.ts', "import type { Circuit } from '../model/circuit';"],
    ['src/scene/fixture.ts', "import * as THREE from 'three';"],
    ['src/scene/fixture.ts', "import type { Circuit } from '../model/circuit';"],
    ['src/learning/fixture.ts', "import type { Solution } from '../sim/solver';"],
    ['src/learning/fixture.ts', "import type { Circuit } from '../model/circuit';"],
    ['src/ui/fixture.ts', "import { x } from '../sim/solver';"],
    ['src/ui/fixture.ts', "import { mount } from 'svelte';"],
    ['src/model/fixture.ts', "import type { Circuit } from './circuit';"],
  ])('%s: `%s` is allowed', async (file, code) => {
    expect(await boundaryErrors(file, code)).toEqual([]);
  });
});
