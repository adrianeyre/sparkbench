<!--
  The exam timer for a Quiz or Mission (#120): time left, as text.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { formatClock, type Countdown } from './exam-timer.svelte';

  interface Props {
    countdown: Countdown;
  }
  let { countdown }: Props = $props();
  const low = $derived(countdown.remaining <= 30);
</script>

<p
  class="clock"
  class:low
  role="timer"
  aria-live="off"
  data-testid="exam-clock"
  data-remaining={countdown.remaining}
>
  <span aria-hidden="true">⏱</span>
  {m['exam.timer.left']({ time: formatClock(countdown.remaining) })}
</p>

<style>
  .clock {
    margin: 0;
    padding: 0 var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .low {
    border-color: var(--color-danger);
    color: var(--color-danger);
  }
</style>
