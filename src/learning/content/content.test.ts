import { describe, expect, it, vi } from 'vitest';

import {
  breadboard,
  builtInComponents,
  builtInDefinitions as definitions,
  colourValue,
  Definitions,
  ldr as ldrDefinition,
  perfboard,
} from '../../model/definitions';
import { createMigrationRegistry } from '../../model/persistence/migrations';
import { listContent, loadContent, sectionsFor } from './loader';
import { parseSections } from './markdown';
import { parseItem } from './schema';
import { validateContent, type RawItem } from './validate';
import dividerJson from '../../../content/challenges/divider-3v/divider-3v.json?raw';
import dividerEnglish from '../../../content/challenges/divider-3v/en.md?raw';
import reachJson from '../../../content/challenges/reach-the-goal/reach-the-goal.json?raw';
import reachEnglish from '../../../content/challenges/reach-the-goal/en.md?raw';

const circuitV1 = {
  format: 'sparkbench-circuit',
  version: 1,
  circuit: {
    boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components: [],
    wires: [],
  },
};

const mission = (steps = ['place-led']) => ({
  id: 'demo',
  order: 1,
  topic: 'leds-and-diodes',
  circuit: circuitV1,
  steps: steps.map((id) => ({
    id,
    check: { type: 'exists', reason: 'needs-led', part: { kind: 'led' } },
  })),
});

const english = [
  '## title',
  'Demo',
  '## summary',
  'A demo.',
  '## complete',
  'Done!',
  '## step:place-led',
  'Place an LED.',
  '## tip:place-led',
  'Drag an LED onto the board.',
  '## hint:needs-led',
  'You need an LED.',
].join('\n');

const raw = (json: unknown, markdown: Record<string, string> = { en: english }): RawItem => ({
  kind: 'missions',
  dir: 'content/missions/demo',
  id: 'demo',
  json,
  markdown,
});

const validate = (...items: RawItem[]) => validateContent(items, { definitions });

describe('content validation (#46)', () => {
  it('accepts a complete item', () => {
    expect(validate(raw(mission()))).toEqual([]);
  });

  it('a Step with no Ghost hint needs a written "## tip:" instead (#49)', () => {
    const noTip = english.replace('## tip:place-led\nDrag an LED onto the board.\n', '');
    expect(validate(raw(mission(), { en: noTip }))).toEqual([
      'content/missions/demo/demo.json: tip "place-led" has no "## tip:place-led" section in en.md',
    ]);
    const ghost = {
      type: 'component',
      definitionId: 'led',
      boardId: 'bb',
      pins: { anode: 'a1', cathode: 'a2' },
      rotation: 0,
    };
    const withGhost = { ...mission(), steps: [{ ...mission().steps[0], ghost: [ghost] }] };
    expect(validate(raw(withGhost, { en: noTip }))).toEqual([]);
  });

  it('a Step id with no matching "## step:" section in en.md fails, naming the file and id', () => {
    const errors = validate(raw(mission(['place-led', 'run-it'])));
    expect(errors).toContain(
      'content/missions/demo/demo.json: step "run-it" has no "## step:run-it" section in en.md',
    );
  });

  it('a Markdown section that refers to no JSON id fails', () => {
    const errors = validate(raw(mission(), { en: `${english}\n## step:ghost-step\nBoo.` }));
    expect(errors).toContain(
      'content/missions/demo/en.md: section "## step:ghost-step" refers to nothing in demo.json',
    );
  });

  it('a translation must cover every section the English file has', () => {
    const errors = validate(raw(mission(), { en: english, fr: '## title\nDémo' }));
    expect(errors).toContain('content/missions/demo/fr.md: missing translation of "## summary"');
  });

  it('rejects invalid JSON and a mismatched id', () => {
    expect(validate({ ...raw(undefined), jsonError: 'not valid JSON' })).toEqual([
      'content/missions/demo/demo.json: not valid JSON',
    ]);
    expect(validate(raw({ ...mission(), id: 'other' }))[0]).toMatch(/must match its folder/);
  });

  it('checks references between items', () => {
    const errors = validate(raw({ ...mission(), requires: ['missions/missing'] }));
    expect(errors).toContain(
      'content/missions/demo: requires "missions/missing", which doesn\'t exist',
    );
  });
});

describe('content JSON schema (#46)', () => {
  it('rejects a string field intended for user-facing text', () => {
    const titled = parseItem('missions', { ...mission(), title: 'Light an LED' });
    expect(titled.ok).toBe(false);
    const stepText = mission();
    const withText = { ...stepText, steps: [{ ...stepText.steps[0], text: 'Place an LED.' }] };
    expect(parseItem('missions', withText).ok).toBe(false);
    // Ids and reason codes are slugs, so prose can't hide in them either.
    expect(parseItem('missions', { ...mission(), id: 'Light an LED' }).ok).toBe(false);
  });

  it('a Mission may turn Component tolerances on or off (#78)', () => {
    for (const tolerances of [true, false]) {
      const parsed = parseItem('missions', { ...mission(), tolerances });
      expect(parsed.ok && parsed.value.tolerances).toBe(tolerances);
    }
    expect(parseItem('missions', { ...mission(), tolerances: 'on' }).ok).toBe(false);
  });

  it('rejects a Component label (user text) in an embedded Circuit', () => {
    const labelled = structuredClone(circuitV1);
    (labelled.circuit.components as unknown[]).push({
      id: 'r',
      definitionId: 'resistor',
      placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
      rotation: 0,
      settings: { resistance: 220 },
      label: 'My resistor',
    });
    const result = parseItem('missions', { ...mission(), circuit: labelled });
    expect(result).toEqual({ ok: false, errors: ["circuit: component 'r' has a label"] });
  });

  it('migrates an embedded Circuit with an old format version on load (#19)', () => {
    const migrate = vi.fn((old: unknown) => {
      const o = old as { board: string };
      return {
        boards: [{ id: o.board, kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
        components: [],
        wires: [],
      };
    });
    const registry = createMigrationRegistry(1, [{ from: 0, migrate }]);
    const v0 = { format: 'sparkbench-circuit', version: 0, circuit: { board: 'old-board' } };
    const result = parseItem('missions', { ...mission(), circuit: v0 }, registry);
    expect(migrate).toHaveBeenCalledOnce();
    expect(result.ok && result.value.circuit.boards[0]?.id).toBe('old-board');
    // Without a migration path the item is rejected.
    expect(parseItem('missions', { ...mission(), circuit: v0 }).ok).toBe(false);
  });
});

describe('languages (#46)', () => {
  it('a fr.md missing a section present in en.md falls back to English for that section', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fr = ['## title', 'Démo', '## summary', '', '## step:place-led', 'Place une LED.'].join(
      '\n',
    );
    const text = sectionsFor('content/missions/demo', { en: english, fr }, 'fr');
    expect(text.title).toBe('Démo');
    expect(text['step:place-led']).toBe('Place une LED.');
    expect(text.complete).toBe('Done!');
    expect(text.summary).toBe('A demo.');
    // Development builds (Vitest runs as one) warn once per missing section.
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"## complete"'));
    warn.mockRestore();
  });

  it('parses sections and reports bad headings', () => {
    const { sections, problems } = parseSections(
      'intro\n## title\nHi\n## Not A Key\n## title\nAgain',
    );
    expect(sections).toEqual({ title: 'Again' });
    expect(problems).toEqual(['not a section key: "## Not A Key"', 'duplicate section "title"']);
  });
});

describe('content loader (#46)', () => {
  it('lists items from the build-time index and loads one lazily with its words', async () => {
    const lessons = listContent('lessons');
    expect(lessons.map((l) => l.id)).toContain('ohms-law');
    expect(lessons.find((l) => l.id === 'ohms-law')?.titles.en).toBe("Ohm's law");
    const loaded = await loadContent('lessons', 'ohms-law');
    expect(loaded.item.circuit.components.map((c) => c.definitionId)).toContain('led');
    expect(loaded.text.maths).toContain('$$');
  });

  it('has one sample item per kind', () => {
    for (const kind of ['missions', 'lessons', 'quizzes', 'challenges', 'badges'] as const)
      expect(listContent(kind).length).toBeGreaterThan(0);
  });

  it('throws for an item that does not exist', async () => {
    await expect(loadContent('lessons', 'nope')).rejects.toThrow(/No lessons item "nope"/);
  });
});

describe('Challenge starting Stimuli (#72)', () => {
  const dir = 'content/challenges/divider-3v';
  const base = JSON.parse(dividerJson) as {
    circuit: { circuit: { components: unknown[] } };
  };
  const markdown = { en: dividerEnglish };
  const ldr = {
    id: 'ldr',
    definitionId: 'ldr',
    placement: { type: 'bench', position: { x: -40, y: 0, z: 40 } },
    rotation: 0,
    settings: {},
  };
  const challenge = (stimuli: unknown): RawItem => ({
    kind: 'challenges',
    dir,
    id: 'divider-3v',
    json: {
      ...base,
      circuit: {
        ...base.circuit,
        circuit: { ...base.circuit.circuit, components: [...base.circuit.circuit.components, ldr] },
      },
      stimuli,
    },
    markdown,
  });

  it('accepts starting Stimuli that the Components declare, within range', () => {
    expect(validate(challenge({ ldr: { light: 50 } }))).toEqual([]);
  });

  it('rejects unknown Components, undeclared Stimuli, wrong types and out-of-range values', () => {
    const errors = validate(
      challenge({ nobody: { light: 1 }, battery: { light: 1 }, ldr: { light: 1e6 } }),
    );
    expect(errors).toEqual([
      `${dir}/divider-3v.json: stimuli names unknown component "nobody"`,
      `${dir}/divider-3v.json: battery has no Stimulus "light"`,
      `${dir}/divider-3v.json: Stimulus "light" of ldr is out of range`,
    ]);
    expect(validate(challenge({ ldr: { light: true } }))).toEqual([
      `${dir}/divider-3v.json: Stimulus "light" of ldr has the wrong type`,
    ]);
  });
});

describe('Challenge starting colour Stimuli (#222)', () => {
  // No built-in part takes a colour yet: an LDR that also has one, for the test.
  const withColour = new Definitions(
    [
      ...builtInComponents.filter((d) => d.id !== 'ldr'),
      {
        ...ldrDefinition,
        stimuli: {
          ...ldrDefinition.stimuli,
          colour: { type: 'colour', default: colourValue(255, 255, 255) },
        },
      },
    ],
    [breadboard, perfboard],
  );
  const dir = 'content/challenges/divider-3v';
  const base = JSON.parse(dividerJson) as { circuit: { circuit: { components: unknown[] } } };
  const challenge = (stimuli: unknown): RawItem => ({
    kind: 'challenges',
    dir,
    id: 'divider-3v',
    json: {
      ...base,
      circuit: {
        ...base.circuit,
        circuit: {
          ...base.circuit.circuit,
          components: [
            ...base.circuit.circuit.components,
            {
              id: 'ldr',
              definitionId: 'ldr',
              placement: { type: 'bench', position: { x: -40, y: 0, z: 40 } },
              rotation: 0,
              settings: {},
            },
          ],
        },
      },
      stimuli,
    },
    markdown: { en: dividerEnglish },
  });
  const check = (stimuli: unknown) =>
    validateContent([challenge(stimuli)], { definitions: withColour });
  const tomato = { r: 216, g: 52, b: 31, brightness: 1 };

  it('accepts a colour for a colour Stimulus', () => {
    expect(check({ ldr: { colour: tomato, light: 50 } })).toEqual([]);
  });

  it('rejects a colour for a number Stimulus, and a number for a colour one', () => {
    expect(check({ ldr: { light: tomato } })).toEqual([
      `${dir}/divider-3v.json: Stimulus "light" of ldr has the wrong type`,
    ]);
    expect(check({ ldr: { colour: 50 } })).toEqual([
      `${dir}/divider-3v.json: Stimulus "colour" of ldr has the wrong type`,
    ]);
  });

  it('rejects a malformed colour', () => {
    expect(check({ ldr: { colour: { ...tomato, r: 256 } } })).not.toEqual([]);
    expect(check({ ldr: { colour: { ...tomato, brightness: 1.5 } } })).not.toEqual([]);
    expect(check({ ldr: { colour: { r: 1, g: 2, b: 3 } } })).not.toEqual([]);
  });
});

describe('Arena checks name a real goal zone (#211)', () => {
  const dir = 'content/challenges/reach-the-goal';
  const base = JSON.parse(reachJson) as {
    check: { type: 'all'; checks: Record<string, unknown>[] };
    circuit: { circuit: { arena: Record<string, unknown> } };
  };
  const challenge = (goal: string | undefined, goals = true): RawItem => ({
    kind: 'challenges',
    dir,
    id: 'reach-the-goal',
    json: {
      ...base,
      requires: [],
      check: {
        ...base.check,
        checks: base.check.checks.map((c) =>
          c.type === 'reachGoal' ? { ...c, ...(goal !== undefined && { goal }) } : c,
        ),
      },
      circuit: {
        ...base.circuit,
        circuit: {
          ...base.circuit.circuit,
          arena: { ...base.circuit.circuit.arena, ...(goals ? {} : { goals: undefined }) },
        },
      },
    },
    markdown: { en: reachEnglish },
  });

  it('accepts a reachGoal for any goal zone, or for one that exists', () => {
    expect(validate(challenge(undefined))).toEqual([]);
    expect(validate(challenge('goal-1'))).toEqual([]);
  });

  it('rejects a reachGoal naming a missing goal zone, or in an arena with none', () => {
    const error = `${dir}/reach-the-goal.json: check reachGoal "missed-goal" names no goal zone in the arena`;
    expect(validate(challenge('nowhere'))).toEqual([error]);
    expect(validate(challenge(undefined, false))).toEqual([error]);
  });
});
