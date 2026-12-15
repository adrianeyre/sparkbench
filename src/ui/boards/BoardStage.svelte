<!--
  A board on its own in a small 3D view (#181, #182, #183). three.js loads on
  first use. The Library shows it with view presets, a slow turn and a labels
  switch; the Quizzes use it with `controls={false}` and handle clicks.
-->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { afterPaint } from '../loading/paint';
  import { SCENE_STEPS } from '../loading/steps';
  import type { ComponentDefinition } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import type { BoardStage, StageLabel, StagePreset } from '../../scene';
  import { text } from '../componentText';
  import { featureName, featurePurpose } from '../featureText';
  import { preferences } from '../settings/preferences.svelte';

  interface Props {
    definition: ComponentDefinition;
    /** Names the test hook (`window.__sparkbenchStages[name]`). */
    name: string;
    /**
     * 'full': view presets, turn and labels switches (the Library); 'views':
     * the presets only (Quizzes, where labels would give answers away).
     */
    controls?: 'full' | 'views';
    /** Features lit as a hint. */
    highlights?: readonly string[];
    /** The keyboard focus ring. */
    focus?: string | null;
    /** Features not on the board (in the Rebuild tray). */
    hidden?: readonly string[];
    /** A click on the board: the feature (or empty footprint) under it, or null. */
    onpick?: (featureId: string | null) => void;
    onkeydown?: (event: KeyboardEvent) => void;
    /** Describes the canvas for screen readers (Quizzes say what to do). */
    describedby?: string;
    onready?: (stage: BoardStage) => void;
    children?: Snippet;
  }
  let {
    definition,
    name,
    controls = 'full',
    highlights = [],
    focus = null,
    hidden = [],
    onpick,
    onkeydown,
    describedby,
    onready,
    children,
  }: Props = $props();

  let host = $state<HTMLDivElement | null>(null);
  let stage = $state.raw<BoardStage | null>(null);
  let loading = $state(true);
  /** Which of SCENE_STEPS the close-up is on while it loads. */
  let loadStep = $state(1);
  let unsupported = $state(false);
  let preset = $state<StagePreset>('top');
  let turn = $state(true);
  let showLabels = $state(false);
  let labels = $state<StageLabel[]>([]);

  const features = $derived(definition.boardBody?.features ?? []);
  const boardName = $derived(text(definition.nameKey));
  const PRESETS: { id: StagePreset; label: () => string }[] = [
    { id: 'top', label: m['boardStage.top'] },
    { id: 'bottom', label: m['boardStage.bottom'] },
    { id: 'front', label: m['boardStage.front'] },
  ];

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
        const s = new scene.BoardStage(host, handle, definition);
        s.canvas.tabIndex = 0;
        s.canvas.setAttribute('role', 'img');
        s.canvas.setAttribute('aria-label', m['boardStage.label']({ name: boardName }));
        if (describedby) s.canvas.setAttribute('aria-describedby', describedby);
        const click = (e: MouseEvent) => onpick?.(s.featureAt(e.clientX, e.clientY));
        const key = (e: KeyboardEvent) => onkeydown?.(e);
        s.canvas.addEventListener('click', click);
        s.canvas.addEventListener('keydown', key);
        cleanup.push(() => {
          s.canvas.removeEventListener('click', click);
          s.canvas.removeEventListener('keydown', key);
        });
        cleanup.push(s.onFrame(() => (labels = s.labels())));
        const observer = new ResizeObserver(() => s.resize());
        observer.observe(host);
        cleanup.push(() => observer.disconnect());
        const hooks = (window.__sparkbenchStages ??= {});
        hooks[name] = {
          definitionId: definition.id,
          frameCount: () => s.frameCount,
          labelsShown: () => (showLabels ? labels.filter((l) => l.visible).length : 0),
          featureClientPosition: (id) => s.featureClientPosition(id),
          preset: () => s.preset,
          spinning: () => s.spinning,
        };
        cleanup.push(() => delete hooks[name]);
        stage = s;
        onready?.(s);
        cleanup.push(() => {
          stage = null;
          s.dispose();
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

  // Turning stops under reduced motion (#109), and is only offered in the Library.
  $effect(() => {
    stage?.setSpin(controls === 'full' && turn && !preferences.reducedMotion);
  });
  $effect(() => {
    stage?.setPreset(preset);
  });
  $effect(() => {
    stage?.setHighlights(highlights);
  });
  $effect(() => {
    stage?.setFocus(focus);
  });
  $effect(() => {
    const s = stage;
    if (!s) return;
    const gone = new Set(hidden);
    for (const f of features) s.setFeatureShown(f.id, !gone.has(f.id));
  });

  const uid = $props.id();
</script>

<div class="board-stage" data-testid="board-stage" data-stage={name}>
  <div class="controls">
    <fieldset class="segmented">
      <legend>{m['boardStage.views']()}</legend>
      {#each PRESETS as p (p.id)}
        <label class="option">
          <input type="radio" name="{uid}-preset" value={p.id} bind:group={preset} />
          <span>{p.label()}</span>
        </label>
      {/each}
    </fieldset>
    {#if controls === 'full'}
      <label class="switch">
        <input
          type="checkbox"
          bind:checked={turn}
          disabled={preferences.reducedMotion}
          aria-describedby={preferences.reducedMotion ? `${uid}-still` : undefined}
          data-testid="stage-turn"
        />
        {m['boardStage.turn']()}
      </label>
      <label class="switch">
        <input type="checkbox" bind:checked={showLabels} data-testid="stage-labels" />
        {m['boardStage.labels']()}
      </label>
      {#if preferences.reducedMotion}
        <p class="note" id="{uid}-still">{m['boardStage.turnOff']()}</p>
      {/if}
    {/if}
  </div>
  <div class="layout" class:with-legend={showLabels}>
    <div class="view">
      <div class="canvas-host" bind:this={host}></div>
      {#if showLabels}
        <!-- Numbered markers on the board; the list beside it names them. -->
        <div class="markers" aria-hidden="true">
          {#each labels as label (label.featureId)}
            {#if label.visible}
              <span
                class="marker"
                data-feature={label.featureId}
                style:left={`${label.x}px`}
                style:top={`${label.y}px`}
              >
                {features.findIndex((f) => f.id === label.featureId) + 1}
              </span>
            {/if}
          {/each}
        </div>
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
        <p class="overlay">{m['boardStage.unsupported']()}</p>
      {/if}
      {@render children?.()}
    </div>
    {#if showLabels}
      <ol class="legend" data-testid="stage-label-list">
        {#each features as feature (feature.id)}
          <li data-feature={feature.id}>
            <span class="name">{featureName(feature)}</span>
            <span class="purpose">{featurePurpose(feature)}</span>
          </li>
        {/each}
      </ol>
    {/if}
  </div>
</div>

<style>
  .board-stage {
    display: grid;
    gap: var(--space-2);
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-4);
  }

  .segmented {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    border: 0;
  }

  .segmented legend {
    float: left;
    margin-right: var(--space-2);
    font-weight: 600;
  }

  .option {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: var(--size-target);
    padding: 0 var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    cursor: pointer;
  }

  /* The chosen view: tint, edge and bar, not colour alone. */
  .option:has(input:checked) {
    border-color: var(--color-accent);
    background: var(--color-accent-soft);
    box-shadow: inset 0 -3px 0 var(--color-accent);
    font-weight: 650;
  }

  .option:has(input:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  .switch {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: var(--size-target);
  }

  .note {
    flex-basis: 100%;
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  .view {
    position: relative;
    height: clamp(240px, 40vh, 380px);
    border-radius: var(--radius-md);
    overflow: hidden;
    background: var(--color-bench-bg);
  }

  .canvas-host {
    position: absolute;
    inset: 0;
  }

  .canvas-host :global(canvas:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: -3px;
  }

  .layout {
    display: grid;
    gap: var(--space-3);
  }

  @media (min-width: 48rem) {
    .layout.with-legend {
      grid-template-columns: minmax(0, 3fr) minmax(14rem, 2fr);
      align-items: start;
    }
  }

  .markers {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .marker {
    position: absolute;
    display: grid;
    place-items: center;
    min-width: 1.4rem;
    height: 1.4rem;
    padding: 0 0.2rem;
    transform: translate(-50%, -50%);
    border: 2px solid var(--color-text);
    border-radius: 999px;
    background: var(--color-surface);
    color: var(--color-text);
    font-size: var(--font-size-xs);
    font-weight: 700;
    box-shadow: var(--shadow-xs);
  }

  .legend {
    margin: 0;
    padding-left: 1.75rem;
    max-height: clamp(240px, 40vh, 380px);
    overflow-y: auto;
    font-size: var(--font-size-sm);
  }

  .legend li + li {
    margin-top: var(--space-1);
  }

  .legend .name {
    display: block;
    font-weight: 600;
  }

  .legend .purpose {
    display: block;
    color: var(--color-text-muted);
  }

  .overlay {
    position: absolute;
    inset: auto 0 45% 0;
    margin: 0;
    text-align: center;
    color: var(--color-overlay-text);
  }
</style>
