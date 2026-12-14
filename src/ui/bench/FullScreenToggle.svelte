<!--
  Full-screen Bench toggle (#112). A toggle button (aria-pressed) that stays in
  the toolbar while full screen, so it is always reachable; Escape also leaves.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { isTypingTarget } from '../keyboard';
  import { fullScreen } from './fullscreen.svelte';

  // Icon-only so the toolbar keeps its size; the name comes from aria-label (and shows as a tooltip).
  const label = $derived(
    fullScreen.active ? m['bench.fullscreen.exit']() : m['bench.fullscreen.enter'](),
  );

  function onKeydown(event: KeyboardEvent) {
    // In the layout fallback (no Fullscreen API) the browser won't handle Escape for us.
    if (event.key !== 'Escape' || !fullScreen.active || event.defaultPrevented) return;
    if (isTypingTarget(event.target)) return;
    void fullScreen.exit();
  }
</script>

<svelte:window onkeydown={onKeydown} />

<button
  type="button"
  class="toggle"
  data-testid="fullscreen-toggle"
  aria-pressed={fullScreen.active}
  aria-label={label}
  data-tooltip={label}
  aria-keyshortcuts={fullScreen.active ? 'Escape' : undefined}
  onclick={() => void fullScreen.toggle()}
>
  <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {#if fullScreen.active}
      <!-- Exit: corners pointing in. -->
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    {:else}
      <!-- Enter: corners pointing out. -->
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    {/if}
  </svg>
</button>

<style>
  .toggle {
    padding-inline: var(--space-2);
    min-width: var(--size-target);
  }
</style>
