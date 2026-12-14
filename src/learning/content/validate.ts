import { checkReasons } from '../../model/checks/evaluate';
import type { Check, PartSelector } from '../../model/checks/types';
import { selectorKinds, selectorLabel, selectsKind } from '../../model/checks/selectors';
import { isFamily } from '../../model/families';
import type { Circuit } from '../../model/circuit';
import { stimulusValueProblem } from '../../model/definitions/stimulus-colour';
import type { DefinitionRegistry } from '../../model/definitions/types';
import { programTextOf } from '../../model/definitions/program';
import type { MigrationRegistry } from '../../model/persistence/migrations';
import { findChip, textOf } from '../../model/value-chips';
import { templateReferences } from '../markdown/templates';
import { applyFix } from '../quiz/spot-the-fault';
import { parseSections } from './markdown';
import { parseItem } from './schema';
import type { ContentByKind, ContentKind, ContentRef } from './types';

/**
 * Build-time content checks (#46), run in CI by `pnpm content:check` and by the
 * unit tests: every JSON file is valid, every section the Markdown refers to
 * exists in the JSON and vice versa, and every translation covers every
 * section the English file has.
 */

export const DEFAULT_LANGUAGE = 'en';

/** One content item as found on disk. */
export interface RawItem {
  readonly kind: ContentKind;
  /** The item folder, e.g. `content/missions/blink`. Used in messages. */
  readonly dir: string;
  /** The folder name, which must equal the JSON file name and its `id`. */
  readonly id: string;
  /** Parsed `<id>.json`, or undefined when missing or not valid JSON. */
  readonly json: unknown;
  /** Why the JSON couldn't be read, if it couldn't. */
  readonly jsonError?: string;
  /** Language code → Markdown text. */
  readonly markdown: Readonly<Record<string, string>>;
}

export interface ValidateOptions {
  readonly definitions: DefinitionRegistry;
  readonly registry?: MigrationRegistry;
}

/** The fixed sections each kind needs, besides those named by ids in its JSON. */
const FIXED: Record<ContentKind, readonly string[]> = {
  missions: ['title', 'summary', 'complete'],
  lessons: ['title', 'summary', 'overview', 'components', 'circuit', 'maths'],
  quizzes: ['title', 'summary'],
  challenges: ['title', 'summary', 'goal'],
  badges: ['title', 'description'],
  templates: ['title', 'summary', 'run'],
};

/** Every section an item's Markdown must have, in order. */
export function requiredSections<K extends ContentKind>(kind: K, item: ContentByKind[K]): string[] {
  const keys = [...FIXED[kind]];
  const hints = (check: Check) => checkReasons(check).map((r) => `hint:${r}`);
  if (kind === 'missions') {
    const mission = item as ContentByKind['missions'];
    for (const step of mission.steps) keys.push(`step:${step.id}`);
    // A Step with nothing to place (Run it, flip a switch) has a written tip instead of a Ghost.
    for (const step of mission.steps) if (step.ghost.length === 0) keys.push(`tip:${step.id}`);
    for (const step of mission.steps) keys.push(...hints(step.check));
    keys.push(...mission.deeper.map((id) => `deeper:${id}`));
  } else if (kind === 'lessons') {
    keys.push(...(item as ContentByKind['lessons']).deeper.map((id) => `deeper:${id}`));
  } else if (kind === 'challenges') {
    keys.push(...hints((item as ContentByKind['challenges']).check));
  } else if (kind === 'quizzes') {
    const quiz = item as ContentByKind['quizzes'];
    // Each question's prompt and worked explanation; spot-the-fault also hints after a wrong click.
    if (quiz.type === 'spot-the-fault' || quiz.type === 'predict-output') {
      for (const q of quiz.questions) keys.push(`question:${q.id}`);
      if (quiz.type === 'spot-the-fault') for (const q of quiz.questions) keys.push(`hint:${q.id}`);
      for (const q of quiz.questions) keys.push(`explain:${q.id}`);
    }
  }
  return [...new Set(keys)];
}

function partKinds(check: Check): PartSelector[] {
  switch (check.type) {
    case 'all':
    case 'any':
      return check.checks.flatMap(partKinds);
    case 'not':
      return partKinds(check.check);
    case 'exists':
    case 'damaged':
      return [check.part];
    case 'series':
    case 'parallel':
      return [...check.parts];
    case 'sameNet':
      return [check.a, check.b].flatMap((e) => ('part' in e ? [e.part] : []));
    case 'measure':
      return 'part' in check ? [check.part] : 'part' in check.at ? [check.at.part] : [];
    case 'timeToReach':
      return [check.part];
    case 'serialContains':
    case 'screenShows':
    case 'ledsLit':
    case 'typedContains':
    case 'sdCardHolds':
      return check.part ? [check.part] : [];
    case 'decodedByte':
      return check.on && 'part' in check.on ? [check.on.part] : [];
    case 'noShort':
    case 'reachGoal':
    case 'noCollision':
    case 'robotMotion':
    case 'onLine':
    case 'lapTime':
    case 'networkPosted':
      return [];
  }
}

/** The Arena checks in a check tree (#211). */
function arenaChecks(check: Check): Check[] {
  switch (check.type) {
    case 'all':
    case 'any':
      return check.checks.flatMap(arenaChecks);
    case 'not':
      return arenaChecks(check.check);
    case 'reachGoal':
    case 'noCollision':
    case 'robotMotion':
    case 'onLine':
    case 'lapTime':
      return [check];
    default:
      return [];
  }
}

/**
 * Problems with a check's Arena checks: they need a robot, a reachGoal needs
 * its goal zone, and an onLine a line to follow.
 */
function arenaProblems(check: Check, circuit: Circuit): string[] {
  const checks = arenaChecks(check);
  if (checks.length === 0) return [];
  const problems: string[] = [];
  if (!circuit.components.some((c) => c.definitionId === 'robot-chassis'))
    problems.push('has an Arena check but no Robot chassis');
  const goals = circuit.arena?.goals ?? [];
  const lines = (circuit.arena?.markings ?? []).filter((m) => m.kind !== 'patch');
  for (const c of checks) {
    if (c.type === 'onLine' && lines.length === 0)
      problems.push(`onLine "${c.reason}" has no line in the arena to follow`);
    if (c.type !== 'reachGoal') continue;
    if (c.goal === undefined ? goals.length === 0 : !goals.some((g) => g.id === c.goal))
      problems.push(`reachGoal "${c.reason}" names no goal zone in the arena`);
  }
  return problems;
}

/**
 * Pin callouts (#252) label a board's Pins, so a Step or Lesson that switches
 * them on needs a board: in its Circuit, or placed by one of the Mission's
 * Ghost hints.
 */
export function pinCalloutProblems(
  item: ContentByKind['missions'] | ContentByKind['lessons'],
  definitions: DefinitionRegistry,
): string[] {
  const isBoard = (definitionId: string) =>
    definitions.component(definitionId)?.board !== undefined;
  const ghosts = 'steps' in item ? item.steps.flatMap((step) => step.ghost) : [];
  const hasBoard =
    item.circuit.components.some((c) => isBoard(c.definitionId)) ||
    ghosts.some((g) => 'definitionId' in g && isBoard(g.definitionId));
  if (hasBoard) return [];
  if ('steps' in item)
    return item.steps
      .filter((step) => step.pinCallouts)
      .map((step) => `step "${step.id}" switches on pin callouts, but there is no board to label`);
  return item.pinCallouts ? ['switches on pin callouts, but there is no board to label'] : [];
}

function checkGhostsAndChecks(
  file: string,
  circuit: Circuit,
  mission: ContentByKind['missions'],
  definitions: DefinitionRegistry,
  errors: string[],
): void {
  for (const step of mission.steps) {
    for (const problem of arenaProblems(step.check, circuit))
      errors.push(`${file}: step "${step.id}" ${problem}`);
    for (const part of partKinds(step.check)) {
      if ('family' in part) {
        if (!isFamily(part.family))
          errors.push(`${file}: step "${step.id}" checks for unknown Family "${part.family}"`);
      } else if (!definitions.component(part.kind))
        errors.push(`${file}: step "${step.id}" checks for unknown component kind "${part.kind}"`);
    }
    for (const ghost of step.ghost) {
      if (ghost.type === 'benchComponent' || ghost.type === 'headerWire') {
        const def = definitions.component(ghost.definitionId);
        if (!def) {
          errors.push(
            `${file}: step "${step.id}" ghost is unknown component "${ghost.definitionId}"`,
          );
          continue;
        }
        if (ghost.type === 'benchComponent' && def.mount !== 'bench')
          errors.push(`${file}: step "${step.id}" ghost "${def.id}" doesn't sit on the Bench`);
        if (ghost.type === 'headerWire' && !def.pins.some((p) => p.id === ghost.pin))
          errors.push(`${file}: step "${step.id}" ghost uses unknown pin "${ghost.pin}"`);
        if (ghost.type === 'benchComponent') continue;
      }
      const board = circuit.boards.find((b) => b.id === ghost.boardId);
      const boardDef = board ? definitions.board(board.kind) : undefined;
      if (!board || !boardDef) {
        errors.push(
          `${file}: step "${step.id}" ghost is on board "${ghost.boardId}", not in the circuit`,
        );
        continue;
      }
      const holes =
        ghost.type === 'wire'
          ? [ghost.from, ghost.to]
          : ghost.type === 'headerWire'
            ? [ghost.from]
            : Object.values(ghost.pins);
      for (const hole of holes) {
        if (!boardDef.holes.includes(hole) && !boardDef.pads.includes(hole))
          errors.push(`${file}: step "${step.id}" ghost uses unknown hole "${hole}"`);
      }
      if (ghost.type === 'component') {
        const def = definitions.component(ghost.definitionId);
        if (!def) {
          errors.push(
            `${file}: step "${step.id}" ghost is unknown component "${ghost.definitionId}"`,
          );
          continue;
        }
        const pins = def.pins.map((p) => p.id).sort();
        if (Object.keys(ghost.pins).sort().join() !== pins.join())
          errors.push(`${file}: step "${step.id}" ghost must place pins ${pins.join(', ')}`);
      }
    }
  }
}

/** Validates every item, and the references between them. Returns error messages (empty when valid). */
export function validateContent(items: readonly RawItem[], options: ValidateOptions): string[] {
  const errors: string[] = [];
  const parsed = new Map<ContentRef, ContentByKind[ContentKind]>();

  for (const raw of items) {
    const file = `${raw.dir}/${raw.id}.json`;
    if (raw.jsonError !== undefined) {
      errors.push(`${file}: ${raw.jsonError}`);
      continue;
    }
    const result = parseItem(raw.kind, raw.json, options.registry);
    if (!result.ok) {
      for (const e of result.errors) errors.push(`${file}: ${e}`);
      continue;
    }
    const item = result.value;
    if (item.id !== raw.id)
      errors.push(`${file}: id "${item.id}" must match its folder "${raw.id}"`);
    parsed.set(`${raw.kind}/${item.id}`, item);

    // Words: English is required and defines the sections every translation must have.
    const english = raw.markdown[DEFAULT_LANGUAGE];
    if (english === undefined) {
      errors.push(`${raw.dir}/${DEFAULT_LANGUAGE}.md: missing`);
      continue;
    }
    const required = requiredSections(raw.kind, item);
    const allowed = new Set(required);
    const en = parseSections(english);
    for (const problem of en.problems) errors.push(`${raw.dir}/en.md: ${problem}`);
    for (const key of required) {
      if (!(key in en.sections) || en.sections[key] === '') {
        const [what, id] = key.includes(':') ? key.split(':') : [key, undefined];
        errors.push(
          id === undefined
            ? `${file}: needs a "## ${key}" section in en.md`
            : `${file}: ${what} "${id}" has no "## ${key}" section in en.md`,
        );
      }
    }
    for (const [lang, text] of Object.entries(raw.markdown)) {
      const { sections, problems } = lang === DEFAULT_LANGUAGE ? en : parseSections(text);
      if (lang !== DEFAULT_LANGUAGE)
        for (const p of problems) errors.push(`${raw.dir}/${lang}.md: ${p}`);
      for (const key of Object.keys(sections)) {
        if (!allowed.has(key))
          errors.push(
            `${raw.dir}/${lang}.md: section "## ${key}" refers to nothing in ${raw.id}.json`,
          );
      }
      if (lang === DEFAULT_LANGUAGE) continue;
      for (const key of Object.keys(en.sections)) {
        if (!(key in sections) || sections[key] === '')
          errors.push(`${raw.dir}/${lang}.md: missing translation of "## ${key}"`);
      }
    }

    // Live values in Maths (#96) must name Components and Settings in the Lesson's Circuit.
    if (raw.kind === 'lessons') {
      const lesson = item as ContentByKind['lessons'];
      for (const [lang, text] of Object.entries(raw.markdown)) {
        const maths = (lang === DEFAULT_LANGUAGE ? en : parseSections(text)).sections.maths ?? '';
        for (const problem of checkTemplates(maths, lesson.circuit, options.definitions))
          errors.push(`${raw.dir}/${lang}.md: ## maths: ${problem}`);
      }
    }

    // Value chips (#251) must find their value in the starting Program.
    if ('circuit' in item && raw.kind !== 'quizzes') {
      for (const problem of valueChipProblems(
        item.circuit,
        options.definitions,
        raw.kind === 'templates',
      ))
        errors.push(`${file}: ${problem}`);
    }

    // Data that must agree with the Component catalogue.
    if (raw.kind === 'missions') {
      const mission = item as ContentByKind['missions'];
      checkGhostsAndChecks(file, mission.circuit, mission, options.definitions, errors);
    }
    if (raw.kind === 'missions' || raw.kind === 'lessons')
      for (const problem of pinCalloutProblems(
        item as ContentByKind['missions'] | ContentByKind['lessons'],
        options.definitions,
      ))
        errors.push(`${file}: ${problem}`);
    if (raw.kind === 'challenges') {
      const challenge = item as ContentByKind['challenges'];
      for (const problem of arenaProblems(challenge.check, challenge.circuit))
        errors.push(`${file}: check ${problem}`);
      for (const part of partKinds(challenge.check))
        if (selectorKinds(part).every((id) => !options.definitions.component(id)))
          errors.push(`${file}: check names unknown component kind "${selectorLabel(part)}"`);
      for (const id of challenge.allowedComponents)
        if (!options.definitions.component(id))
          errors.push(`${file}: allowedComponents has unknown component "${id}"`);
      for (const [componentId, values] of Object.entries(challenge.stimuli ?? {})) {
        const component = challenge.circuit.components.find((c) => c.id === componentId);
        const definition = component && options.definitions.component(component.definitionId);
        if (!definition) {
          errors.push(`${file}: stimuli names unknown component "${componentId}"`);
          continue;
        }
        for (const [name, value] of Object.entries(values)) {
          const schema = definition.stimuli?.[name];
          const problem = schema && stimulusValueProblem(schema, value);
          if (!schema) errors.push(`${file}: ${componentId} has no Stimulus "${name}"`);
          else if (problem === 'type')
            errors.push(`${file}: Stimulus "${name}" of ${componentId} has the wrong type`);
          else if (problem === 'range')
            errors.push(`${file}: Stimulus "${name}" of ${componentId} is out of range`);
        }
      }
    }
    if (raw.kind === 'quizzes' && 'type' in item && item.type === 'spot-the-fault') {
      for (const q of item.questions) {
        const found =
          q.answer.type === 'wire'
            ? q.circuit.wires.some((w) => w.id === q.answer.id)
            : q.circuit.components.some((c) => c.id === q.answer.id);
        if (!found)
          errors.push(
            `${file}: question "${q.id}" answer ${q.answer.type} "${q.answer.id}" is not in its circuit`,
          );
        else {
          try {
            applyFix(q);
          } catch (error) {
            errors.push(`${file}: question "${q.id}" fix: ${(error as Error).message}`);
          }
        }
      }
    }
    if (raw.kind === 'quizzes' && 'type' in item && item.type === 'predict-output') {
      for (const q of item.questions) {
        const part =
          'part' in q.target ? q.target.part : 'part' in q.target.at ? q.target.at.part : null;
        if (part && selectorKinds(part).every((id) => !options.definitions.component(id)))
          errors.push(
            `${file}: question "${q.id}" measures unknown component kind "${selectorLabel(part)}"`,
          );
        if (part && !q.circuit.components.some((c) => selectsKind(part, c.definitionId)))
          errors.push(
            `${file}: question "${q.id}" measures a "${selectorLabel(part)}" its circuit doesn't have`,
          );
      }
    }
    if (
      raw.kind === 'quizzes' &&
      'type' in item &&
      (item.type === 'find-the-feature' || item.type === 'rebuild-board')
    ) {
      const board = options.definitions.component(item.board);
      if (!board?.boardBody)
        errors.push(`${file}: board "${item.board}" is not a board with Board features`);
      else if (
        item.type === 'rebuild-board' &&
        !board.boardBody.features.some((f) => f.leads !== undefined)
      )
        errors.push(`${file}: board "${item.board}" has no Board features with leads to rebuild`);
    }
    if (raw.kind === 'quizzes' && 'type' in item && item.type === 'find-the-part') {
      const answers = new Set<string>();
      for (const q of item.questions) {
        const component = item.circuit.components.find((c) => c.id === q.answer);
        if (!component)
          errors.push(
            `${file}: question "${q.id}" answer "${q.answer}" is not a component in its circuit`,
          );
        if (answers.has(q.answer)) errors.push(`${file}: answer "${q.answer}" is used twice`);
        answers.add(q.answer);
      }
    }
  }

  // Unlock rules and badges must point at items that exist.
  for (const [ref, item] of parsed) {
    const file = `content/${ref}`;
    if ('requires' in item) {
      for (const required of item.requires) {
        if (!parsed.has(required))
          errors.push(`${file}: requires "${required}", which doesn't exist`);
        if (required === ref) errors.push(`${file}: requires itself`);
      }
    }
    if ('related' in item) {
      for (const linked of item.related) {
        if (!parsed.has(linked)) errors.push(`${file}: related "${linked}", which doesn't exist`);
        if (!linked.startsWith('missions/') && !linked.startsWith('quizzes/'))
          errors.push(`${file}: related "${linked}" must be a Mission or a Quiz`);
      }
    }
    if ('condition' in item) {
      for (const id of item.condition.ids ?? []) {
        if (!parsed.has(`${item.condition.kind}/${id}`))
          errors.push(`${file}: badge counts "${item.condition.kind}/${id}", which doesn't exist`);
      }
    }
  }
  return errors;
}

/**
 * Problems with a Circuit's value chips (#251): each must find its value, in
 * range, in its board's Program. A Template's chip must name a Component in
 * its Circuit; a Mission's may name one the learner hasn't placed yet.
 */
export function valueChipProblems(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  requireComponents: boolean,
): string[] {
  const problems: string[] = [];
  for (const component of circuit.components) {
    if (!component.valueChips) continue;
    const definition = definitions.component(component.definitionId);
    if (!definition) continue;
    const program = textOf(programTextOf(component, definition));
    for (const chip of component.valueChips) {
      if (!findChip(program, chip))
        problems.push(
          `${component.id}: value chip "${chip.id}" finds no ${chip.kind} in range after "${chip.match.before}" (occurrence ${chip.match.occurrence ?? 1})`,
        );
      if (
        requireComponents &&
        chip.componentId !== undefined &&
        !circuit.components.some((c) => c.id === chip.componentId)
      )
        problems.push(
          `${component.id}: value chip "${chip.id}" links to "${chip.componentId}", which isn't in the circuit`,
        );
    }
  }
  return problems;
}

/** Problems with the `{{ … }}` live-value templates in a Lesson's Maths (#96). */
export function checkTemplates(
  maths: string,
  circuit: Circuit,
  definitions: DefinitionRegistry,
): string[] {
  let refs;
  try {
    refs = templateReferences(maths);
  } catch (error) {
    return [`template: ${(error as Error).message}`];
  }
  const problems: string[] = [];
  for (const ref of refs) {
    const component = circuit.components.find((c) => c.id === ref.componentId);
    if (!component) {
      problems.push(`template names Component "${ref.componentId}", which isn't in the Circuit`);
      continue;
    }
    if (ref.type !== 'setting') continue;
    const schema = definitions.component(component.definitionId)?.settings[ref.settingId];
    if (schema?.type !== 'number')
      problems.push(
        `template names "${ref.componentId}.${ref.settingId}", which isn't a number Setting`,
      );
  }
  return problems;
}
