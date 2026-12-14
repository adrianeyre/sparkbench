import { describe, expect, it } from 'vitest';
import { serialise } from '../../model/persistence/serialise';
import { editor } from '../editor.svelte';
import { benchView } from './view-state.svelte';

describe('Bench view toggles (#81)', () => {
  it('are view state only: not in the Circuit, its saved form or the undo history', () => {
    const before = editor.store.get();
    const saved = JSON.stringify(serialise(before));
    benchView.toggleWires();
    benchView.toggleGhostBoard();
    expect(benchView.wiresHidden).toBe(true);
    expect(benchView.ghostBoard).toBe(true);
    // The same Circuit object: nothing was applied, so no command and no undo step.
    expect(editor.store.get()).toBe(before);
    expect(JSON.stringify(serialise(editor.store.get()))).toBe(saved);
    expect(saved).not.toMatch(/ghost|hidden/i);
    expect(editor.history.canUndo()).toBe(false);
    benchView.toggleWires();
    benchView.toggleGhostBoard();
    expect(benchView.wiresHidden).toBe(false);
    expect(editor.history.canUndo()).toBe(false);
  });
});
