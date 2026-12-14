/** Test helper: every fixture for a format version, keyed by file name. */
const files = import.meta.glob<unknown>('./v*/*.json', { eager: true, import: 'default' });

export interface Fixture {
  readonly name: string;
  readonly data: unknown;
}

export function fixturesForVersion(version: number): readonly Fixture[] {
  const prefix = `./v${version}/`;
  return Object.entries(files)
    .filter(([path]) => path.startsWith(prefix))
    .map(([path, data]) => ({ name: path.slice(prefix.length, -'.json'.length), data }));
}

/**
 * A stand-in v0 → v1 migration for the `v0/` fixtures. Version 1 is the first
 * real format, so tests register this to prove older saves migrate and load.
 */
export function fakeV0Migration(old: unknown): unknown {
  const o = old as {
    boards: { id: string; type: string; x: number; z: number }[];
    parts: { id: string; definition: string; resistance: number }[];
    wires: [];
  };
  return {
    boards: o.boards.map((b) => ({
      id: b.id,
      kind: b.type,
      position: { x: b.x, y: 0, z: b.z },
      rotation: 0,
    })),
    components: o.parts.map((p) => ({
      id: p.id,
      definitionId: p.definition,
      placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
      rotation: 0,
      settings: { resistance: p.resistance },
    })),
    wires: [],
  };
}
