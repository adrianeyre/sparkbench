import type { Circuit } from '../../model/circuit';
import { programLanguageOf } from '../../model/definitions/program';
import { programFiles } from '../../model/definitions/program-files';
import type { DefinitionRegistry } from '../../model/definitions/types';
import type { CircuitState } from '../circuit-state.svelte';
import type { Selection } from '../selection.svelte';
import type { RunController } from '../simulation/run-controller.svelte';

/** The C subset reference (#98): what the microcontroller's language supports. */
export const SUBSET_REFERENCE_URL =
  'https://github.com/adrianeyre/sparkbench/blob/main/docs/microcontroller-c-subset.md';
/** The Python subset reference (#177, ADR-0061). */
export const PYTHON_REFERENCE_URL =
  'https://github.com/adrianeyre/sparkbench/blob/main/docs/microcontroller-python-subset.md';

/** Why a Run didn't start: a Board's program has a compile error. */
export interface ProgramBlock {
  readonly componentId: string;
  readonly line: number;
  /** The Program file the error is in, for a Program of several files (ADR-0083). */
  readonly file?: string;
  /** "Line 3: Expected ; but found int." (with its file, in a Program of several files) */
  readonly text: string;
}

/**
 * Checks every microcontroller Board's program before a Run starts (#100). A
 * program that doesn't compile blocks the Run with a clear message, and the
 * Board is selected so its code editor opens with the error marked. The
 * compiler and the error wording load on first use, outside the first-load
 * bundle.
 */
export class ProgramCheck {
  blocked: ProgramBlock | null = $state(null);
  readonly #definitions: DefinitionRegistry;
  readonly #selection: Selection;

  constructor(
    editor: CircuitState,
    run: RunController,
    selection: Selection,
    definitions: DefinitionRegistry,
  ) {
    this.#definitions = definitions;
    this.#selection = selection;
    run.addPreRunCheck((circuit) => this.#check(circuit));
    // The message describes the program as it was: any edit makes it stale.
    editor.history.subscribe(({ kind }) => {
      if (kind === 'structural') this.blocked = null;
    });
  }

  dismiss(): void {
    this.blocked = null;
  }

  async #check(circuit: Circuit): Promise<boolean> {
    this.blocked = null;
    const boards = circuit.components.flatMap((component) => {
      const definition = this.#definitions.component(component.definitionId);
      if (!definition?.program) return [];
      return [
        {
          component,
          definition,
          // Every file of the Program (ADR-0083): a module or header can have the error.
          source: programFiles(component, definition),
          language: programLanguageOf(component, definition),
        },
      ];
    });
    if (boards.length === 0) return true;
    const python = boards.some((b) => b.language === 'python');
    const [{ compileProgram, boardCompileOptions }, { diagnosticLine }, pythonModule] =
      await Promise.all([
        import('../../sim/mcu'),
        import('./diagnostic-text'),
        python ? import('../../sim/python') : Promise.resolve(null),
      ]);
    for (const { component, definition, source, language } of boards) {
      const board = definition.board;
      const result =
        language === 'python' && pythonModule
          ? pythonModule.compilePython(source, pythonModule.pythonCompileOptions(board))
          : compileProgram(source, boardCompileOptions(board));
      if (result.ok) continue;
      const first = result.errors[0]!;
      this.blocked = {
        componentId: component.id,
        line: first.line,
        ...(first.file !== undefined && { file: first.file }),
        text: diagnosticLine(first),
      };
      this.#selection.select(component.id);
      return false;
    }
    return true;
  }
}
