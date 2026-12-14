import { definitions } from '../../model';
import { diagnose, type Diagnosis } from '../../learning/diagnostics/diagnose';
import { bench } from '../bench/benchState.svelte';
import { editor } from '../editor.svelte';
import { run, simulation } from '../session.svelte';
import { hasRun } from '../simulation/run-machine';

/**
 * "Why isn't it working?" (#86): while the panel is open, the rule-based
 * diagnostics follow the Circuit and the last Run, and every probable cause
 * is highlighted on the Bench.
 */
class DiagnosticsState {
  open = $state(false);

  /** The probable causes, most likely first (empty: no problems found). */
  get results(): Diagnosis[] {
    if (!this.open) return [];
    const view = simulation.view;
    const lastRun = hasRun(run.state) ? { sample: view.latest, faults: view.faults } : null;
    return diagnose(editor.circuit, definitions, lastRun);
  }

  check(): void {
    this.open = true;
  }

  close(): void {
    this.open = false;
    bench.controller?.setHighlight(null);
  }

  /** Highlights the causes on the Bench (all of them, or one). */
  highlight(results: readonly Diagnosis[]): void {
    const controller = bench.controller;
    if (!controller) return;
    if (results.length === 0) {
      controller.setHighlight(null);
      return;
    }
    controller.setHighlight({
      components: [...new Set(results.flatMap((d) => d.components))],
      wires: [...new Set(results.flatMap((d) => d.wires))],
      pins: results.flatMap((d) => d.pins),
    });
  }
}

export const diagnostics = new DiagnosticsState();
