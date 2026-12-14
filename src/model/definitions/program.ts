import type { ProgramSource } from '../circuit';
import type { ComponentDefinition, ProgramLanguage } from './types';

/**
 * A board's Program and its language (ADR-0061). A placed board keeps its own
 * Program text (`Component.program`) and, on a board that takes more than one
 * language, the language it is written in (`Component.programLanguage`).
 * Absent text means the definition's default Program in that language, and an
 * absent language the board's first one.
 */

interface ProgramHolder {
  readonly program?: ProgramSource;
  readonly programLanguage?: ProgramLanguage;
}

/** The languages a definition's Program can be written in. */
export function programLanguages(definition: ComponentDefinition): readonly ProgramLanguage[] {
  return definition.board?.languages ?? (definition.program ? ['c'] : []);
}

/** The language a placed board's Program is in. */
export function programLanguageOf(
  component: ProgramHolder,
  definition: ComponentDefinition,
): ProgramLanguage {
  const languages = programLanguages(definition);
  const chosen = component.programLanguage;
  return chosen !== undefined && languages.includes(chosen) ? chosen : (languages[0] ?? 'c');
}

/** The default Program a definition starts with in `language`. */
export function defaultProgram(
  definition: ComponentDefinition,
  language: ProgramLanguage = programLanguages(definition)[0] ?? 'c',
): string {
  const program = definition.program;
  if (!program) return '';
  if (language === (programLanguages(definition)[0] ?? 'c')) return program.default;
  return program.defaults?.[language] ?? '';
}

/**
 * A placed board's Program text: its entry file's (ADR-0083). Use
 * `programFiles` (`program-files.ts`) for every file of the Program.
 */
export function programTextOf(component: ProgramHolder, definition: ComponentDefinition): string {
  const source = component.program;
  if (source === undefined)
    return defaultProgram(definition, programLanguageOf(component, definition));
  return typeof source === 'string' ? source : (source[0]?.text ?? '');
}
