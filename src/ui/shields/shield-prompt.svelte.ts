import type { Circuit, ShieldChoice } from '../../model';

/**
 * Deleting a board that carries a Shield (#267, ADR-0096) asks first whether
 * the Shield goes too or is taken off to lie on the Bench. One question at a
 * time; the dialog (`ShieldDeleteDialog.svelte`) answers it.
 */
class ShieldPrompt {
  /** The Shields' names being asked about, or null when nothing is asked. */
  asking = $state.raw<{ readonly count: number } | null>(null);
  #resolve: ((choice: ShieldChoice | null) => void) | null = null;

  /** Asks about `count` Shields; resolves with the choice, or null for Cancel. */
  ask(count: number): Promise<ShieldChoice | null> {
    this.#resolve?.(null);
    this.asking = { count };
    return new Promise((resolve) => (this.#resolve = resolve));
  }

  answer(choice: ShieldChoice | null): void {
    const resolve = this.#resolve;
    this.#resolve = null;
    this.asking = null;
    resolve?.(choice);
  }
}

export const shieldPrompt = new ShieldPrompt();

/** How many Shields sit on these Components. */
export function shieldsCarried(circuit: Circuit, componentIds: readonly string[]): number {
  return circuit.boards.filter(
    (b) => b.stackedOn !== undefined && componentIds.includes(b.stackedOn),
  ).length;
}

/**
 * Deletes Components, asking first about any Shield on them (#267): `remove`
 * runs with the choice, or not at all if the learner cancels.
 */
export async function deleteAskingAboutShields(
  circuit: Circuit,
  componentIds: readonly string[],
  remove: (shields?: ShieldChoice) => void,
): Promise<void> {
  const count = shieldsCarried(circuit, componentIds);
  if (count === 0) {
    remove();
    return;
  }
  const choice = await shieldPrompt.ask(count);
  if (choice) remove(choice);
}
