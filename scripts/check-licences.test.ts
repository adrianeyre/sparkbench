import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkBundle, checkDependencies, licenceFromNodeModules } from './check-licences';

const root = resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

describe('licence and bundle check', () => {
  it('passes for this repository: permissive runtime licences, no ngspice dependency', () => {
    expect(checkDependencies(pkg, licenceFromNodeModules(root))).toEqual([]);
    expect(
      Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some((n) => /ngspice/i.test(n)),
    ).toBe(false);
  });

  it('fails if ngspice is added as any kind of dependency', () => {
    expect(
      checkDependencies({ devDependencies: { 'ngspice-wasm': '1.0.0' } }, () => 'MIT'),
    ).toHaveLength(1);
    expect(checkDependencies({ dependencies: { ngspice: '1.0.0' } }, () => 'MIT')[0]).toMatch(
      /ngspice must never/,
    );
  });

  it('fails for a copyleft runtime dependency', () => {
    expect(checkDependencies({ dependencies: { gpl: '1.0.0' } }, () => 'GPL-3.0')).toHaveLength(1);
    expect(
      checkDependencies({ dependencies: { dual: '1.0.0' } }, () => '(MIT OR GPL-3.0)'),
    ).toEqual([]);
  });

  it('fails if a built file contains ngspice', () => {
    const dir = mkdtempSync(join(tmpdir(), 'bundle-'));
    try {
      writeFileSync(join(dir, 'clean.js'), 'export const x = 1;');
      expect(checkBundle(dir)).toEqual([]);
      writeFileSync(join(dir, 'dirty.js'), 'import "ngspice";');
      expect(checkBundle(dir)).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
