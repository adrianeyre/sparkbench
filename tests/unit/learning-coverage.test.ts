import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { componentsIn } from '../../scripts/content-plugin.ts';
import type { Check, PartSelector } from '../../src/model/checks/types';
import { selectorKinds } from '../../src/model/checks/selectors';
import { builtInDefinitions } from '../../src/model/definitions';

/**
 * ADR-0099: every Catalogue entry is covered by learning content.
 *
 * - a Template whose Circuit has it;
 * - a Mission with a Step that involves it: its check names it (a Family Step
 *   names every member of the Family) or its Ghost hint places it. A Board,
 *   which no check names, counts when a Mission is built on it;
 * - a Quiz question about it: it is in a question's Circuit, or it is the
 *   board a board Quiz is about.
 *
 * Today's gaps are listed in `learning-coverage-allowlist.json`. The list may
 * only shrink: an entry that becomes covered must come off it, so the test
 * fails until it does. `UPDATE_COVERAGE=1 pnpm vitest run learning-coverage`
 * rewrites the list from the content (to shrink it, never to grow it in review).
 */
const ROOT = resolve(import.meta.dirname, '../..');
const ALLOWLIST_FILE = resolve(import.meta.dirname, 'learning-coverage-allowlist.json');
const allowlist = JSON.parse(readFileSync(ALLOWLIST_FILE, 'utf8')) as {
  noMission: string[];
  noQuiz: string[];
};

const folders = readContent(ROOT);
const entries = [
  ...builtInDefinitions.components().map((d) => d.id),
  ...builtInDefinitions.boards().map((d) => d.id),
].sort();

function selectorsIn(check: Check): PartSelector[] {
  const out: PartSelector[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      if (
        Object.keys(record).every(
          (k) => k === 'kind' || k === 'family' || k === 'settings' || k === 'board',
        ) &&
        (typeof record.kind === 'string' || typeof record.family === 'string')
      )
        out.push(record as PartSelector);
      else Object.values(record).forEach(visit);
    }
  };
  visit(check);
  return out;
}

interface MissionJson {
  steps: { check: Check; ghost?: { definitionId?: string }[] }[];
  circuit: { circuit?: { boards?: { kind: string }[] } };
}

const covered = {
  template: new Set<string>(),
  mission: new Set<string>(),
  quiz: new Set<string>(),
};
for (const folder of folders) {
  const json = folder.json as Record<string, unknown>;
  if (folder.kind === 'templates') for (const id of componentsIn(json)) covered.template.add(id);
  if (folder.kind === 'quizzes') for (const id of componentsIn(json)) covered.quiz.add(id);
  if (folder.kind === 'missions') {
    const mission = json as unknown as MissionJson;
    for (const step of mission.steps) {
      for (const selector of selectorsIn(step.check))
        for (const id of selectorKinds(selector)) covered.mission.add(id);
      for (const ghost of step.ghost ?? [])
        if (ghost.definitionId) covered.mission.add(ghost.definitionId);
    }
    for (const board of mission.circuit.circuit?.boards ?? []) covered.mission.add(board.kind);
  }
}

const gaps = {
  noTemplate: entries.filter((id) => !covered.template.has(id)),
  noMission: entries.filter((id) => !covered.mission.has(id)),
  noQuiz: entries.filter((id) => !covered.quiz.has(id)),
};

if (process.env.UPDATE_COVERAGE)
  writeFileSync(
    ALLOWLIST_FILE,
    `${JSON.stringify({ noMission: gaps.noMission, noQuiz: gaps.noQuiz }, null, 2)}\n`,
  );

describe('learning coverage (ADR-0099)', () => {
  it('every Catalogue entry is in a Template', () => {
    expect(gaps.noTemplate).toEqual([]);
  });

  it('every Catalogue entry is in a Mission Step, apart from the allowlisted gaps', () => {
    expect(gaps.noMission.filter((id) => !allowlist.noMission.includes(id))).toEqual([]);
  });

  it('every Catalogue entry is in a Quiz question, apart from the allowlisted gaps', () => {
    expect(gaps.noQuiz.filter((id) => !allowlist.noQuiz.includes(id))).toEqual([]);
  });

  it('the allowlist only shrinks: a covered entry must come off it', () => {
    expect(allowlist.noMission.filter((id) => covered.mission.has(id))).toEqual([]);
    expect(allowlist.noQuiz.filter((id) => covered.quiz.has(id))).toEqual([]);
  });

  it('the allowlist names only Catalogue entries, each once', () => {
    for (const list of [allowlist.noMission, allowlist.noQuiz]) {
      expect(list.filter((id) => !entries.includes(id))).toEqual([]);
      expect(new Set(list).size).toBe(list.length);
    }
  });
});
