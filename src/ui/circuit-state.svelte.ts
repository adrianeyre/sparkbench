import type { Circuit } from '../model/circuit';
import type { Command } from '../model/commands/commands';
import type { ApplyOptions, History } from '../model/commands/history';
import type { WritableCircuitStore } from '../model/store';

/**
 * Turns the framework-free CircuitStore and History into values Svelte can
 * read reactively. The UI reads through this and changes the Circuit only by
 * issuing commands.
 */
export class CircuitState {
  circuit: Circuit = $state.raw() as Circuit;
  canUndo = $state(false);
  canRedo = $state(false);
  nextUndo: Command | undefined = $state.raw();
  nextRedo: Command | undefined = $state.raw();

  /** Writable only so start-up loading (a share link) can set the first Circuit; edits go through `apply`. */
  readonly store: WritableCircuitStore;
  readonly history: History;

  constructor(store: WritableCircuitStore, history: History) {
    this.store = store;
    this.history = history;
    this.circuit = store.get();
    store.subscribe((circuit) => {
      this.circuit = circuit;
    });
    history.subscribe(() => this.#syncHistory());
  }

  apply(command: Command, options?: ApplyOptions) {
    this.history.apply(command, options);
  }

  undo() {
    this.history.undo();
  }

  redo() {
    this.history.redo();
  }

  #syncHistory() {
    this.canUndo = this.history.canUndo();
    this.canRedo = this.history.canRedo();
    this.nextUndo = this.history.nextUndo();
    this.nextRedo = this.history.nextRedo();
  }
}
