import { bench } from '../bench/benchState.svelte';
import { router } from '../router.svelte';

/** How long to wait for the Bench to load (three.js and the renderer) before giving up. */
const WAIT_MS = 30_000;

/**
 * Goes to the Bench and starts placing a Component there with the keyboard
 * (#79): arrow keys move it, Enter places it, Esc cancels. The pointer can
 * move it too. The first visit to the Bench loads it, so this waits for it.
 */
export async function placeOnBench(definitionId: string): Promise<boolean> {
  router.go('bench');
  const start = performance.now();
  while (!bench.controller) {
    if (bench.unsupported || performance.now() - start > WAIT_MS) return false;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  // Let the Bench become visible before it takes focus.
  await new Promise((resolve) => requestAnimationFrame(resolve));
  bench.controller.beginPlacement(definitionId, 'keyboard');
  return true;
}
