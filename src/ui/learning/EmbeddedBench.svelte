<!--
  A small 3D Bench with its own Circuit, for Lessons and Quizzes (ADR-0021).
  three.js loads on first use, as for the main Bench.
-->
<script lang="ts">
  import { preferences } from '../settings/preferences.svelte';
  import { onMount } from 'svelte';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { afterPaint } from '../loading/paint';
  import { SCENE_STEPS } from '../loading/steps';
  import type { History } from '../../model/commands/history';
  import type { Circuit } from '../../model/circuit';
  import PinCallouts from '../bench/PinCallouts.svelte';
  import { definitions } from '../../model';
  import type { CircuitStore } from '../../model/store';
  import { m } from '../../paraglide/messages.js';
  import type {
    CameraState,
    LiveValues,
    PickTarget,
    SceneController,
    SceneHighlight,
  } from '../../scene';

  interface Props {
    /** Names the test hook (`window.__sparkbenchEmbeds[name]`). */
    name: string;
    store: CircuitStore;
    history: History;
    label: string;
    camera?: Partial<CameraState>;
    selectable?: boolean;
    /** The Run's latest values, read every frame to light LEDs (#40); null without a Run. */
    liveValues?: () => LiveValues | null;
    highlights?: readonly SceneHighlight[];
    onPick?: (componentId: string | null) => void;
    /** A click on a Component or a Wire (spot-the-fault, #84). */
    onPickTarget?: (target: PickTarget | null) => void;
    onReady?: (controller: SceneController) => void;
    /** Shows Pin callouts (#252) for this Circuit over the Bench; none when null. */
    pinCalloutsFor?: Circuit | null;
  }
  let {
    name,
    store,
    history,
    label,
    camera,
    selectable = true,
    liveValues,
    highlights = [],
    onPick,
    onPickTarget,
    onReady,
    pinCalloutsFor = null,
  }: Props = $props();

  let host = $state<HTMLDivElement | null>(null);
  let controller = $state.raw<SceneController | null>(null);
  let loading = $state(true);
  /** Which of SCENE_STEPS the Bench is on while it loads. */
  let loadStep = $state(1);
  let unsupported = $state(false);

  // The Settings choice, defaulting to the operating system's (#109).
  const reducedMotion = () => preferences.reducedMotion;

  onMount(() => {
    let disposed = false;
    let cleanup: (() => void)[] = [];
    void (async () => {
      const scene = await import('../../scene');
      loadStep = 2;
      try {
        const handle = await scene.createRenderer();
        loadStep = 3;
        await afterPaint();
        if (disposed || !host) {
          handle.renderer.dispose();
          return;
        }
        const c = new scene.SceneController(host, handle, store, history, definitions, {
          reducedMotion,
          selectable,
          liveValues: () => liveValues?.() ?? null,
        });
        c.canvas.setAttribute('role', 'application');
        c.canvas.setAttribute('aria-label', label);
        c.canvas.setAttribute('aria-roledescription', m['bench.canvas.roleDescription']());
        if (camera) c.setCamera(camera);
        cleanup.push(c.onPick((id) => onPick?.(id)));
        cleanup.push(c.onPickTarget((target) => onPickTarget?.(target)));
        const hooks = (window.__sparkbenchEmbeds ??= {});
        hooks[name] = {
          circuit: () => store.get(),
          ledLevel: (id) => c.ledLevel(id),
          componentClientPosition: (id) => c.componentClientPosition(id),
          wireClientPosition: (id) => c.wireClientPosition(id),
          frameCount: () => c.frameCount,
        };
        cleanup.push(() => delete hooks[name]);
        controller = c;
        onReady?.(c);
        cleanup.push(() => {
          controller = null;
          c.dispose();
        });
      } catch (error) {
        if (error instanceof scene.UnsupportedRendererError) unsupported = true;
        else throw error;
      } finally {
        loading = false;
      }
    })();
    return () => {
      disposed = true;
      for (const fn of cleanup) fn();
      cleanup = [];
    };
  });

  // Theme (#110) and quality level (#113) from Settings.
  $effect(() => {
    controller?.setTheme(preferences.benchTheme);
  });
  $effect(() => {
    controller?.setQuality(preferences.quality);
  });

  $effect(() => {
    controller?.setHighlights(highlights);
  });
</script>

<div class="embedded" data-testid="embedded-bench-{name}" data-embedded-bench={name}>
  <div class="canvas-host" bind:this={host}></div>
  {#if pinCalloutsFor}
    <PinCallouts {controller} circuit={pinCalloutsFor} />
  {/if}
  {#if loading}
    <div class="overlay">
      <LoadingIndicator
        title={m['bench.loading']()}
        detail={SCENE_STEPS[loadStep - 1]?.()}
        step={loadStep}
        steps={SCENE_STEPS.length}
        tone="overlay"
      />
    </div>
  {/if}
  {#if unsupported}
    <p class="overlay">{m['bench.unsupported.body']()}</p>
  {/if}
</div>

<style>
  .embedded {
    position: relative;
    height: clamp(240px, 45vh, 420px);
    border-radius: var(--radius-md);
    overflow: hidden;
    background: var(--color-bench-bg);
  }

  .canvas-host {
    position: absolute;
    inset: 0;
  }

  .canvas-host :global(.bench-canvas:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: -3px;
  }

  .overlay {
    position: absolute;
    inset: auto 0 45% 0;
    margin: 0;
    text-align: center;
    color: var(--color-overlay-text);
  }
</style>
