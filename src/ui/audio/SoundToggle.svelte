<!--
  Global mute (#76): a toggle button in the top bar, on every page, pressed while sound is
  on. Sound is off until the user turns it on; turning it on is the user
  gesture that lets the browser start audio.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { audio } from './audio.svelte';

  // Icon-only so the top bar keeps its size; the name comes from aria-label (and shows as a tooltip).
  const label = $derived(audio.muted ? m['audio.unmute']() : m['audio.mute']());
</script>

<button
  type="button"
  class="toggle"
  data-testid="sound-toggle"
  aria-pressed={!audio.muted}
  aria-label={m['audio.sound']()}
  data-tooltip={label}
  onclick={() => audio.setMuted(!audio.muted)}
>
  <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
    {#if audio.muted}
      <!-- Muted: a cross beside the speaker. -->
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    {:else}
      <!-- On: sound waves. -->
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    {/if}
  </svg>
</button>

<style>
  .toggle {
    padding-inline: var(--space-2);
    min-width: var(--size-target);
  }
</style>
