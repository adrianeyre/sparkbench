<!--
  Something is loading: a spinner and what is loading, a progress bar, and what it is doing now.
  With `step` and `steps` the bar has one segment per step and the line under it says
  "Step 2 of 3: Starting the graphics"; without them the bar slides, for a download whose
  size isn't known. Styles are in `src/ui/theme/loading.css`, shared with the start-up screen.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';

  interface Props {
    /** What is loading, such as "Loading the Bench…". */
    title: string;
    /** What it is doing now, such as "Starting the graphics". */
    detail?: string;
    /** The current step, from 1. */
    step?: number;
    steps?: number;
    /** 'overlay' over the dark 3D Bench; 'surface' (the default) on a panel or page. */
    tone?: 'surface' | 'overlay';
    /** Left-aligned and tight, for a narrow panel or a status line. */
    compact?: boolean;
  }
  let { title, detail, step, steps, tone = 'surface', compact = false }: Props = $props();

  const total = $derived(steps !== undefined && steps > 1 ? steps : 0);
  /** The current step, kept within 1…steps. */
  const current = $derived(total ? Math.min(Math.max(1, Math.round(step ?? 1)), total) : 0);
  const info = $derived(
    total
      ? detail
        ? m['loading.stepDetail']({ step: current, steps: total, detail })
        : m['loading.stepCount']({ step: current, steps: total })
      : (detail ?? ''),
  );
</script>

<div
  class="loading-indicator"
  role="status"
  data-tone={tone}
  data-size={compact ? 'compact' : undefined}
  data-step={total ? current : undefined}
  data-steps={total || undefined}
  data-testid="loading-indicator"
>
  <p class="loading-title"><span class="spinner" aria-hidden="true"></span>{title}</p>
  <div
    class="loading-bar"
    role="progressbar"
    aria-label={title}
    aria-valuemin={total ? 0 : undefined}
    aria-valuemax={total || undefined}
    aria-valuenow={total ? current - 1 : undefined}
    aria-valuetext={total ? info : undefined}
    data-indeterminate={total ? undefined : ''}
  >
    {#if total}
      {#each { length: total }, index (index)}
        <span data-state={index < current - 1 ? 'done' : index === current - 1 ? 'active' : 'todo'}
        ></span>
      {/each}
    {:else}
      <span></span>
    {/if}
  </div>
  {#if info}
    <p class="loading-detail">{info}</p>
  {/if}
</div>
