import { fileURLToPath } from 'node:url';
import { build, type PluginOption, type Rollup } from 'vite';
import { describe, expect, it } from 'vitest';
import config from '../../vite.config';

/**
 * The solver runs in a Web Worker loaded as its own chunk (PRD SIM-6), so none
 * of the engine is in what index.html loads first. The protocol module (types
 * and two constants) is shared on purpose.
 */
const root = fileURLToPath(new URL('../..', import.meta.url));
const engineModule = /\/src\/sim\/(?!worker\/protocol\.ts)/;

/**
 * The app's plugins less Paraglide's: in a build it rewrites `src/paraglide` for
 * its virtual modules, which would break every other test file importing
 * messages while this one builds. The compiled messages (`pnpm i18n`) build as they are.
 */
const plugins = (config.plugins ?? [])
  .flat(Infinity as 1)
  .filter(
    (p: PluginOption) => !(p && typeof p === 'object' && 'name' in p && /paraglide/.test(p.name)),
  );

describe('solver chunk', () => {
  it('is not part of the first-load bundle', async () => {
    const { test: _test, ...app } = config;
    void _test;
    const result = (await build({
      ...app,
      configFile: false,
      root,
      plugins,
      logLevel: 'silent',
      build: { ...app.build, write: false, outDir: 'dist-chunk-test' },
    })) as Rollup.RollupOutput | Rollup.RollupOutput[];
    const outputs = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output);
    const chunks = outputs.filter((o): o is Rollup.OutputChunk => o.type === 'chunk');
    const byFile = new Map(chunks.map((c) => [c.fileName, c]));

    // The entry chunk and everything it imports statically = the first load.
    const firstLoad = new Set<Rollup.OutputChunk>();
    const visit = (chunk: Rollup.OutputChunk | undefined) => {
      if (!chunk || firstLoad.has(chunk)) return;
      firstLoad.add(chunk);
      for (const file of chunk.imports) visit(byFile.get(file));
    };
    chunks.filter((c) => c.isEntry).forEach(visit);
    expect(firstLoad.size).toBeGreaterThan(0);

    const leaked = [...firstLoad].flatMap((c) => c.moduleIds.filter((id) => engineModule.test(id)));
    expect(leaked).toEqual([]);

    // The worker is emitted separately and contains the engine.
    const worker = outputs.find((o) => /solver\.worker-.*\.js$/.test(o.fileName));
    expect(worker).toBeDefined();
    const source = worker!.type === 'chunk' ? worker!.code : String(worker!.source);
    expect(source).toContain('Unexpected message');
    expect(source.length).toBeGreaterThan(10_000);
  }, 60_000);
});
