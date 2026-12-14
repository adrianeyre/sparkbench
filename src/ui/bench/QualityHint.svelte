<!--
  Offers a lower quality level when the Bench's frame rate stays low (#113).
  Shown once per session at most, never again once dismissed.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { preferences, type QualityLevel } from '../settings/preferences.svelte';
  import { bench } from './benchState.svelte';
  import { LowFrameRateWatch, lowerQuality } from './frame-rate';

  interface Props {
    active: boolean;
  }
  let { active }: Props = $props();

  const watch = new LowFrameRateWatch();
  let show = $state(false);
  let answered = false;

  const levelLabels: Record<QualityLevel, () => string> = {
    low: m['settings.quality.low'],
    medium: m['settings.quality.medium'],
    high: m['settings.quality.high'],
  };
  const lower = $derived(lowerQuality(preferences.quality));

  $effect(() => {
    const fps = bench.status?.fps ?? 0;
    if (!active || answered || preferences.qualityHintDismissed || lower === null) {
      watch.reset();
      return;
    }
    if (watch.update(fps, performance.now() / 1000)) show = true;
  });

  function accept() {
    if (lower) preferences.setQuality(lower);
    show = false;
    answered = true;
    watch.reset();
  }

  function dismiss() {
    preferences.dismissQualityHint();
    show = false;
    answered = true;
  }
</script>

{#if show && lower}
  <div class="hint" role="status" data-testid="quality-hint">
    <p>{m['bench.quality.slow']()}</p>
    <div class="buttons">
      <button type="button" class="primary" data-testid="quality-hint-lower" onclick={accept}>
        {m['bench.quality.lower']({ level: levelLabels[lower]() })}
      </button>
      <button type="button" data-testid="quality-hint-dismiss" onclick={dismiss}>
        {m['bench.quality.dismiss']()}
      </button>
    </div>
  </div>
{/if}

<style>
  .hint {
    position: absolute;
    left: 50%;
    bottom: var(--space-4);
    transform: translateX(-50%);
    max-width: min(30rem, calc(100% - 2 * var(--space-4)));
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-md);
    color: var(--color-text);
    z-index: 5;
  }

  p {
    margin: 0 0 var(--space-2);
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  button {
    min-height: max(36px, var(--size-target));
  }
</style>
