<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import type { CameraKey, PresetName } from '../../scene';
  import { bench } from './benchState.svelte';
  import { KEYBOARD_KEYS } from './keyboard-keys';

  interface Props {
    /** Floating over the Bench (wide screens): its pop-ups open upwards. */
    docked?: boolean;
  }
  let { docked = false }: Props = $props();

  const presets: { id: PresetName; label: () => string }[] = [
    { id: 'threeQuarter', label: m['bench.camera.threeQuarter'] },
    { id: 'top', label: m['bench.camera.top'] },
    { id: 'front', label: m['bench.camera.front'] },
    { id: 'bottom', label: m['bench.camera.bottom'] },
  ];

  /**
   * A button for every camera gesture (#107): one-finger orbit (rotate, tilt),
   * two-finger pan and pinch zoom, for anyone who can't or won't use gestures.
   */
  const moves: { key: CameraKey; icon: string; label: () => string; shortcut: string }[] = [
    { key: 'rotateLeft', icon: '⟲', label: m['bench.camera.rotateLeft'], shortcut: 'Q' },
    { key: 'tiltUp', icon: '⤒', label: m['bench.camera.tiltUp'], shortcut: 'PageUp' },
    { key: 'rotateRight', icon: '⟳', label: m['bench.camera.rotateRight'], shortcut: 'E' },
    { key: 'forward', icon: '↑', label: m['bench.camera.panUp'], shortcut: 'W' },
    { key: 'zoomIn', icon: '+', label: m['bench.camera.zoomIn'], shortcut: '+' },
    { key: 'left', icon: '←', label: m['bench.camera.panLeft'], shortcut: 'A' },
    { key: 'tiltDown', icon: '⤓', label: m['bench.camera.tiltDown'], shortcut: 'PageDown' },
    { key: 'right', icon: '→', label: m['bench.camera.panRight'], shortcut: 'D' },
    { key: 'back', icon: '↓', label: m['bench.camera.panDown'], shortcut: 'S' },
    { key: 'zoomOut', icon: '−', label: m['bench.camera.zoomOut'], shortcut: '-' },
  ];

  /** The camera buttons open as a small panel, so the Bench keeps its height. */
  let movesOpen = $state(false);
  let movesButton = $state<HTMLButtonElement | null>(null);

  function movesKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !movesOpen) return;
    event.stopPropagation();
    movesOpen = false;
    movesButton?.focus();
  }

  let helpOpen = $state(false);
</script>

<div class="toolbar" class:docked role="toolbar" aria-label={m['bench.toolbar.label']()}>
  {#each presets as preset (preset.id)}
    <button
      type="button"
      data-preset={preset.id}
      disabled={!bench.controller}
      onclick={() => bench.controller?.goToPreset(preset.id)}
    >
      {preset.label()}
    </button>
  {/each}
  <div class="moves-wrap" role="presentation" onkeydown={movesKeydown}>
    <button
      type="button"
      aria-expanded={movesOpen}
      aria-controls="camera-moves"
      data-testid="camera-moves-toggle"
      bind:this={movesButton}
      onclick={() => (movesOpen = !movesOpen)}
    >
      {m['bench.camera.gestures']()}
    </button>
    <div
      id="camera-moves"
      class="moves"
      role="group"
      aria-label={m['bench.camera.gestures']()}
      hidden={!movesOpen}
    >
      {#each moves as move (move.key)}
        <button
          type="button"
          class="move"
          data-camera={move.key}
          aria-label={move.label()}
          data-tooltip={move.label()}
          aria-keyshortcuts={move.shortcut}
          disabled={!bench.controller}
          onclick={() => bench.controller?.nudgeCamera(move.key)}
        >
          <span aria-hidden="true">{move.icon}</span>
        </button>
      {/each}
    </div>
  </div>
  <div class="help">
    <button
      type="button"
      aria-expanded={helpOpen}
      aria-controls="bench-keys-help"
      onclick={() => (helpOpen = !helpOpen)}
      onblur={() => (helpOpen = false)}
    >
      {m['bench.keys.button']()}
    </button>
    <div id="bench-keys-help" role="tooltip" class="tooltip" class:open={helpOpen}>
      <strong>{m['bench.keys.title']()}</strong>
      <ul>
        {#each KEYBOARD_KEYS as key, i (i)}
          <li>{key()}</li>
        {/each}
      </ul>
    </div>
  </div>
</div>

<style>
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
  }

  .moves-wrap {
    position: relative;
  }

  .moves {
    position: absolute;
    right: 0;
    top: calc(100% + var(--space-1));
    z-index: 30;
    display: grid;
    grid-template-columns: repeat(5, auto);
    gap: var(--space-1);
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: 0 4px 16px var(--color-shadow);
  }

  .moves[hidden] {
    display: none;
  }

  .move {
    min-width: var(--size-target);
    padding: 0;
    font-size: var(--font-size-lg);
    line-height: 1;
  }

  .help {
    position: relative;
  }

  .tooltip {
    display: none;
    position: absolute;
    right: 0;
    top: calc(100% + var(--space-1));
    z-index: 30;
    width: min(20rem, 80vw);
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: 0 4px 16px var(--color-shadow);
    font-size: var(--font-size-sm);
  }

  .tooltip.open,
  .help:hover .tooltip {
    display: block;
  }

  @media (max-width: 767.98px) {
    /* The toolbar row scrolls sideways; let the list hang below it instead of being clipped. */
    .help,
    .moves-wrap {
      position: static;
    }
  }

  /* Docked at the foot of the Bench: the pop-ups open upwards, inside it. */
  .docked .moves,
  .docked .tooltip {
    top: auto;
    bottom: calc(100% + var(--space-2));
  }

  .tooltip ul {
    margin: var(--space-2) 0 0;
    padding-left: var(--space-4);
  }
</style>
