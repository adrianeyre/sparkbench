/**
 * Licence and bundle check (ADR-0010):
 * - every runtime dependency has a permissive licence (MIT, BSD, Apache-2.0, ISC);
 * - ngspice (copyleft, used only to generate reference fixtures) is not a
 *   dependency of any kind and does not appear in the built bundle.
 *
 *   pnpm check:licences          # checks package.json, and dist/ if it exists
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const PERMISSIVE_LICENCES = [
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  '0BSD',
];

interface PackageJson {
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
  readonly optionalDependencies?: Readonly<Record<string, string>>;
  readonly peerDependencies?: Readonly<Record<string, string>>;
  readonly license?: string;
}

/** Problems with the dependency list; empty when everything is fine. */
export function checkDependencies(
  pkg: PackageJson,
  licenceOf: (name: string) => string | undefined,
): string[] {
  const problems: string[] = [];
  const all = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
    ...pkg.optionalDependencies,
    ...pkg.peerDependencies,
  };
  for (const name of Object.keys(all)) {
    if (/ngspice/i.test(name))
      problems.push(`${name}: ngspice must never be a package dependency (ADR-0010, ADR-0019)`);
  }
  for (const name of Object.keys(pkg.dependencies ?? {})) {
    const licence = licenceOf(name);
    const ok =
      licence !== undefined &&
      licence.split(/\s+OR\s+|[()]/).some((l) => PERMISSIVE_LICENCES.includes(l.trim()));
    if (!ok)
      problems.push(
        `${name}: runtime dependency licence '${licence ?? 'unknown'}' is not permissive`,
      );
  }
  return problems;
}

/** Built files that mention ngspice; empty when the bundle is clean. */
export function checkBundle(distDir: string): string[] {
  const problems: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path);
      else if (
        /\.(js|mjs|wasm|html|css|json)$/.test(entry) &&
        /ngspice/i.test(readFileSync(path, 'latin1'))
      ) {
        problems.push(`${path}: the bundle must not contain ngspice`);
      }
    }
  };
  if (existsSync(distDir)) walk(distDir);
  return problems;
}

export function licenceFromNodeModules(root: string): (name: string) => string | undefined {
  return (name) => {
    try {
      const pkg = JSON.parse(
        readFileSync(join(root, 'node_modules', name, 'package.json'), 'utf8'),
      ) as PackageJson;
      return pkg.license;
    } catch {
      return undefined;
    }
  };
}

if (import.meta.main) {
  const root = resolve(import.meta.dirname, '..');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as PackageJson;
  const problems = [
    ...checkDependencies(pkg, licenceFromNodeModules(root)),
    ...checkBundle(join(root, 'dist')),
  ];
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log('Licences OK; ngspice is not a dependency and not in the bundle.');
}
