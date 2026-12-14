/**
 * Regenerates the SPICE reference fixtures (ADR-0019):
 *
 *   pnpm ref:generate              # every circuit in reference/circuits
 *   pnpm ref:generate rc-charge    # just the named circuits
 *
 * Needs ngspice on the PATH, or set NGSPICE to another command, e.g. a Docker
 * image: NGSPICE="docker run --rm -v $TMPDIR:$TMPDIR -w $TMPDIR <image> ngspice".
 * The deck runs in a temporary directory, which is the working directory.
 * ngspice is a development tool only; it is never a package dependency.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { format, resolveConfig } from 'prettier';
import type { ReferenceCircuit } from '../reference/types.ts';
import {
  parsePrintOutput,
  parseWrdata,
  toFixture,
  toSpiceDeck,
  TRAN_OUTPUT_FILE,
} from './spice-deck.ts';

const root = resolve(import.meta.dirname, '..');
const circuitsDir = join(root, 'reference', 'circuits');
const fixturesDir = join(root, 'reference', 'fixtures');
const [command = 'ngspice', ...commandArgs] = (process.env['NGSPICE'] ?? 'ngspice')
  .split(' ')
  .filter(Boolean);

/** Runs ngspice and returns everything it printed (stdout, then stderr). */
function run(args: string[], cwd: string): string {
  const result = spawnSync(command, [...commandArgs, ...args], { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`ngspice exited with ${result.status}\n${result.stderr}`);
  return `${result.stdout}\n${result.stderr}`;
}

function ngspiceVersion(): string {
  const dir = mkdtempSync(join(tmpdir(), 'sparkbench-ngspice-'));
  try {
    const match = /ngspice-\d+(\.\d+)?/.exec(run(['-v'], dir));
    if (!match) throw new Error('Could not read the ngspice version');
    return match[0];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const wanted = new Set(process.argv.slice(2));
const generator = ngspiceVersion();
const files = readdirSync(circuitsDir)
  .filter((f) => f.endsWith('.json'))
  .sort();

for (const file of files) {
  const circuit = JSON.parse(readFileSync(join(circuitsDir, file), 'utf8')) as ReferenceCircuit;
  if (wanted.size > 0 && !wanted.has(circuit.name)) continue;
  const deck = toSpiceDeck(circuit);
  const dir = mkdtempSync(join(tmpdir(), 'sparkbench-ngspice-'));
  try {
    writeFileSync(join(dir, 'deck.cir'), deck.text);
    const stdout = run(['-b', 'deck.cir'], dir);
    // ngspice still writes partial results after giving up ("Timestep too small").
    if (/simulation\(s\) aborted|Timestep too small/i.test(stdout))
      throw new Error(`${circuit.name}: ngspice aborted the simulation\n${stdout.slice(-2000)}`);
    const tran = circuit.tran
      ? parseWrdata(readFileSync(join(dir, TRAN_OUTPUT_FILE), 'utf8'))
      : undefined;
    const fixture = toFixture(circuit, deck, generator, parsePrintOutput(stdout), tran);
    // Formatted as Prettier would, so a regeneration diff shows only real changes.
    const file = join(fixturesDir, `${circuit.name}.json`);
    const options = { ...(await resolveConfig(file)), filepath: file };
    writeFileSync(file, await format(JSON.stringify(fixture, null, 2), options));
    console.log(`${circuit.name}: written with ${generator}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
