import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Rapier stays out of the first download (#207, ADR-0066): only the Arena
 * loader imports it, and only with a dynamic `import()`, so the bundler makes
 * it a chunk of its own that the solver worker fetches for an Arena Run.
 * `pnpm size` checks the built chunks (`.size-limit.js`).
 */
const SRC = join(import.meta.dirname, '../../src');
const RAPIER = '@dimforge/rapier3d-compat';

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'paraglide' ? [] : sources(path);
    return /\.(ts|svelte)$/.test(name) && !/\.test\.ts$/.test(name) ? [path] : [];
  });
}

describe('the physics engine is loaded lazily (#207)', () => {
  it('only the Arena loader imports Rapier, and only with import()', () => {
    const importers = sources(SRC).filter((file) => readFileSync(file, 'utf8').includes(RAPIER));
    const byValue = importers.filter((file) => {
      const text = readFileSync(file, 'utf8');
      // `import type` is erased; a dynamic import() becomes a separate chunk.
      const statics = [...text.matchAll(/^\s*import\s+(?!type\b)[^;]*?from\s+'([^']+)'/gms)];
      return statics.some((m) => m[1] === RAPIER);
    });
    expect(byValue).toEqual([]);
    const dynamic = importers.filter((file) =>
      readFileSync(file, 'utf8').includes(`import('${RAPIER}')`),
    );
    expect(dynamic.map((file) => relative(SRC, file))).toEqual(['sim/arena/loader.ts']);
  });

  it('nothing outside the solver worker reaches the loader', () => {
    const users = sources(SRC)
      .filter((file) => !file.includes(join('sim', 'arena')))
      .filter((file) => /from\s+'[^']*arena\/loader'/.test(readFileSync(file, 'utf8')));
    expect(users.map((file) => relative(SRC, file))).toEqual(['sim/worker/runner.ts']);
  });
});
