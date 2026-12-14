import type { BoardDefinition, ComponentDefinition, DefinitionRegistry } from './types';
import { validateBoardDefinition, validateComponentDefinition } from './validate';

/**
 * Looks up Component and Board definitions by id, and lists them. Optionally
 * validates every definition as it is added (done at load in development).
 */
export class Definitions implements DefinitionRegistry {
  readonly #components = new Map<string, ComponentDefinition>();
  readonly #boards = new Map<string, BoardDefinition>();

  constructor(
    components: readonly ComponentDefinition[] = [],
    boards: readonly BoardDefinition[] = [],
    { validate = false }: { validate?: boolean } = {},
  ) {
    for (const def of components) {
      if (validate) assertValid(def.id, validateComponentDefinition(def));
      this.#components.set(def.id, def);
    }
    for (const def of boards) {
      if (validate) assertValid(def.id, validateBoardDefinition(def));
      this.#boards.set(def.id, def);
    }
  }

  component(id: string): ComponentDefinition | undefined {
    return this.#components.get(id);
  }

  board(id: string): BoardDefinition | undefined {
    return this.#boards.get(id);
  }

  /** Like `component`, but throws for an unknown id. */
  requireComponent(id: string): ComponentDefinition {
    const def = this.#components.get(id);
    if (!def) throw new Error(`Unknown Component definition "${id}"`);
    return def;
  }

  /** Like `board`, but throws for an unknown id. */
  requireBoard(id: string): BoardDefinition {
    const def = this.#boards.get(id);
    if (!def) throw new Error(`Unknown Board definition "${id}"`);
    return def;
  }

  components(): ComponentDefinition[] {
    return [...this.#components.values()];
  }

  boards(): BoardDefinition[] {
    return [...this.#boards.values()];
  }
}

function assertValid(id: string, errors: string[]): void {
  if (errors.length > 0) throw new Error(`Invalid definition "${id}":\n- ${errors.join('\n- ')}`);
}
