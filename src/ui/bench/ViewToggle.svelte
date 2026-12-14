<!--
  The Bench / Schematic / PCB / Arena view switch (#82, #116, #208): one press
  changes what the Bench area shows. Each button says whether it is the
  current view, and a status message announces the change to screen readers.
  The Arena is offered only when the Circuit has a Robot chassis.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { definitions } from '../../model';
  import { editor } from '../editor.svelte';
  import { robotChassisIds } from '../arena/robots';
  import { BENCH_VIEWS, views, type BenchView } from '../session.svelte';

  const names: Record<BenchView, () => string> = {
    bench: m['view.bench'],
    schematic: m['view.schematic'],
    pcb: m['view.pcb'],
    arena: m['view.arena'],
  };
  const icons: Record<BenchView, string> = { bench: '▦', schematic: '⏚', pcb: '▣', arena: '◈' };
  const hasRobot = $derived(robotChassisIds(editor.circuit, definitions).length > 0);
  const shown = $derived(BENCH_VIEWS.filter((view) => view !== 'arena' || hasRobot));

  let announcement = $state('');
  function show(view: BenchView) {
    if (views.view === view) return;
    views.view = view;
    announcement = m['view.announce']({ view: names[view]() });
  }
</script>

<div class="views" role="group" aria-label={m['view.label']()} data-testid="view-toggle">
  {#each shown as view (view)}
    <button
      type="button"
      aria-pressed={views.view === view}
      data-testid="view-{view}"
      onclick={() => show(view)}
    >
      <span aria-hidden="true">{icons[view]}</span>
      {names[view]()}
    </button>
  {/each}
  <span class="visually-hidden" role="status" data-testid="view-announcement">{announcement}</span>
</div>

<style>
  /* A segmented control: one outline, the chosen view filled, with a bar under it. */
  .views {
    display: inline-flex;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-xs);
    overflow: hidden;
  }

  button {
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  button + button {
    border-left: 1px solid var(--color-border);
  }

  button[aria-pressed='true'] {
    background: var(--color-accent-soft);
    box-shadow: inset 0 -3px 0 var(--color-accent);
  }
</style>
