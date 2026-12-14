import type { WritableCircuitStore } from '../store';
import { applyCommand, commandKind, type Command, type CommandKind } from './commands';
import { applyPatches, changedIdsOf, type Patch } from './patches';

/** One undo step: one command, a coalesced run of Setting changes, or a transaction. */
interface HistoryEntry {
  readonly commands: readonly Command[];
  readonly forward: readonly Patch[];
  readonly inverse: readonly Patch[];
  readonly kind: CommandKind;
  /** Set when the entry may absorb further Setting changes from the same interaction. */
  readonly coalesceKey?: string;
}

/** Emitted once per applied command, and once per undo/redo step. */
export interface HistoryEvent {
  readonly cause: 'apply' | 'undo' | 'redo';
  readonly commands: readonly Command[];
  /** 'structural' if any command in the step is structural, so the Run can end (WB-16). */
  readonly kind: CommandKind;
}

export type HistoryListener = (event: HistoryEvent) => void;

export interface ApplyOptions {
  /**
   * An id for the current user interaction (e.g. one knob drag, or one burst
   * of typing in the code editor). Consecutive `changeSetting` commands for the
   * same Component Setting, or `setProgram` commands for the same Board, with
   * the same interaction id merge into one undo step.
   */
  readonly interaction?: string;
}

/**
 * The single path for changing the Circuit (ADR-0007): applies commands to the
 * store and keeps in-memory undo/redo stacks. History is never persisted.
 */
export interface History {
  /** Applies a command as one undo step (or part of the open transaction). Clears redo. */
  apply(command: Command, options?: ApplyOptions): void;
  /** Runs `fn`; every command applied inside it becomes one undo step. Rolls back if `fn` throws. */
  transaction<T>(fn: () => T): T;
  undo(): boolean;
  redo(): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
  /** The first command of the step the next `undo()` reverses, for naming the Undo button. */
  nextUndo(): Command | undefined;
  /** The first command of the step the next `redo()` re-applies. */
  nextRedo(): Command | undefined;
  clear(): void;
  /** Called after every applied command, undo and redo. Returns an unsubscribe function. */
  subscribe(listener: HistoryListener): () => void;
}

function combinedKind(commands: readonly Command[]): CommandKind {
  const kinds = new Set(commands.map(commandKind));
  return kinds.has('structural') ? 'structural' : kinds.has('setting') ? 'setting' : 'instrument';
}

export function createHistory(store: WritableCircuitStore, { limit = 200 } = {}): History {
  let undoStack: HistoryEntry[] = [];
  let redoStack: HistoryEntry[] = [];
  const listeners = new Set<{ listener: HistoryListener }>();
  /** Open transaction, collecting commands and patches. */
  let pending: { commands: Command[]; forward: Patch[]; inverse: Patch[] } | null = null;

  const emit = (event: HistoryEvent): void => {
    for (const { listener } of [...listeners]) listener(event);
  };

  const push = (entry: HistoryEntry): void => {
    undoStack.push(entry);
    if (undoStack.length > limit) undoStack = undoStack.slice(-limit);
    redoStack = [];
  };

  return {
    apply(command, options) {
      const before = store.get();
      const applied = applyCommand(before, command);
      store.commit(applied.circuit, changedIdsOf(applied.forward, before), {
        type: 'command',
        name: command.type,
        kind: applied.kind,
      });

      if (pending) {
        pending.commands.push(command);
        pending.forward.push(...applied.forward);
        pending.inverse.unshift(...applied.inverse);
      } else {
        const coalesceKey =
          options?.interaction === undefined
            ? undefined
            : command.type === 'changeSetting'
              ? `${options.interaction}\u0000${command.componentId}\u0000${command.settingId}`
              : command.type === 'setProgram'
                ? `${options.interaction}\u0000${command.componentId}\u0000#program`
                : undefined;
        const last = undoStack.at(-1);
        if (
          coalesceKey !== undefined &&
          last?.coalesceKey === coalesceKey &&
          redoStack.length === 0
        ) {
          // Keep the oldest inverse (back to before the drag) and the newest forward.
          undoStack[undoStack.length - 1] = {
            ...last,
            commands: [...last.commands, command],
            forward: applied.forward,
          };
        } else {
          push({
            commands: [command],
            forward: applied.forward,
            inverse: applied.inverse,
            kind: applied.kind,
            coalesceKey,
          });
        }
      }
      emit({ cause: 'apply', commands: [command], kind: applied.kind });
    },

    transaction(fn) {
      if (pending) return fn(); // Nested transactions join the outer one.
      const before = store.get();
      pending = { commands: [], forward: [], inverse: [] };
      let result;
      try {
        result = fn();
      } catch (error) {
        const rollback = pending;
        pending = null;
        if (rollback.commands.length > 0) {
          store.commit(before, changedIdsOf(rollback.inverse, store.get()), { type: 'replace' });
        }
        throw error;
      }
      const done = pending;
      pending = null;
      if (done.commands.length > 0) {
        push({
          commands: done.commands,
          forward: done.forward,
          inverse: done.inverse,
          kind: combinedKind(done.commands),
        });
      }
      return result;
    },

    undo() {
      const entry = undoStack.pop();
      if (!entry) return false;
      const before = store.get();
      store.commit(applyPatches(before, entry.inverse), changedIdsOf(entry.inverse, before), {
        type: 'undo',
      });
      redoStack.push(entry);
      emit({ cause: 'undo', commands: entry.commands, kind: entry.kind });
      return true;
    },

    redo() {
      const entry = redoStack.pop();
      if (!entry) return false;
      const before = store.get();
      store.commit(applyPatches(before, entry.forward), changedIdsOf(entry.forward, before), {
        type: 'redo',
      });
      // A redone step never absorbs later Setting changes.
      undoStack.push({ ...entry, coalesceKey: undefined });
      emit({ cause: 'redo', commands: entry.commands, kind: entry.kind });
      return true;
    },

    canUndo: () => undoStack.length > 0,
    canRedo: () => redoStack.length > 0,
    nextUndo: () => undoStack.at(-1)?.commands[0],
    nextRedo: () => redoStack.at(-1)?.commands[0],

    clear() {
      undoStack = [];
      redoStack = [];
    },

    subscribe(listener) {
      const entry = { listener };
      listeners.add(entry);
      return () => {
        listeners.delete(entry);
      };
    },
  };
}
