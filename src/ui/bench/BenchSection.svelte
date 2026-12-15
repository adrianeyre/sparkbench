<script lang="ts">
  import { preferences } from '../settings/preferences.svelte';
  import { onMount } from 'svelte';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { afterPaint } from '../loading/paint';
  import { SCENE_STEPS } from '../loading/steps';
  import { m } from '../../paraglide/messages.js';
  import { definitions } from '../../model';
  import { editor } from '../editor.svelte';
  import { importFile } from '../circuitActions.svelte';
  import {
    logic,
    meter,
    modes,
    run,
    runOutput,
    scope,
    selection,
    simulation,
  } from '../session.svelte';
  import { isLogicChannel, LOGIC_CHANNELS } from '../../model/circuit';
  import { hasRun } from '../simulation/run-machine';
  import { faultVisuals } from '../simulation/fault-visuals';
  import { bench } from './benchState.svelte';
  import FaultLabels from './FaultLabels.svelte';
  import PinCallouts from './PinCallouts.svelte';
  import { pinCalloutsView } from './pin-callouts.svelte';
  import FocusAnnouncer from './FocusAnnouncer.svelte';
  import QualityHint from './QualityHint.svelte';
  import { isTypingTarget } from '../keyboard';
  import { focusPartsList, sheet } from '../shell/sheet.svelte';
  import { installTestHooks, showGallery } from './testHooks';
  import { missionState } from '../learning/mission.svelte';
  import { assembly } from '../assembly/assembly.svelte';
  import { ASSIST_SNAP_MM, autoWire } from '../settings/auto-wire.svelte';
  import { wireAssist } from './assist.svelte';
  import { benchView } from './view-state.svelte';
  import { hoverLabel, type HoverRef } from './hover-label';
  import { valueChipLink } from '../code/value-chip-link.svelte';
  import { deleteAskingAboutShields } from '../shields/shield-prompt.svelte';

  interface Props {
    active: boolean;
    /** The Embed view (#119): the Bench can be looked at and Run, but not edited. */
    readOnly?: boolean;
  }
  let { active, readOnly = false }: Props = $props();

  let host = $state<HTMLDivElement | null>(null);
  /** What the mouse is over, and where, for the name tooltip (ADR-0053). */
  let hovered = $state<{ target: HoverRef; x: number; y: number } | null>(null);
  const hoverText = $derived(hovered ? hoverLabel(editor.circuit, hovered.target) : null);
  /** The tooltip's spot in the Bench, kept inside it. */
  const tooltipAt = $derived.by(() => {
    if (!hovered || !host) return null;
    const rect = host.getBoundingClientRect();
    return {
      left: Math.min(Math.max(0, hovered.x - rect.left + 14), Math.max(0, rect.width - 220)),
      top: Math.max(0, hovered.y - rect.top + 18),
    };
  });
  let loading = $state(true);
  /** Which of SCENE_STEPS the Bench is on while it loads. */
  let loadStep = $state(1);
  const params = new URLSearchParams(window.location.search);
  const debug = params.has('debug');

  // The Settings choice, defaulting to the operating system's (#109).
  const reducedMotion = () => preferences.reducedMotion;

  onMount(() => {
    let disposed = false;
    let cleanup: (() => void)[] = [];
    void (async () => {
      // three.js is only downloaded when the Bench is first shown (#14).
      const scene = await import('../../scene');
      loadStep = 2;
      try {
        const handle = await scene.createRenderer();
        loadStep = 3;
        // Show the step before building the scene, which holds the page for a moment.
        await afterPaint();
        if (disposed || !host) {
          handle.renderer.dispose();
          return;
        }
        const controller = new scene.SceneController(
          host,
          handle,
          editor.store,
          editor.history,
          definitions,
          {
            reducedMotion,
            // Polled every frame; null once the Run is reset (a sample the worker sent just
            // before the reset must not bring the old values back). Averaged like the eye
            // does, so a fast-blinking LED glows steadily (#63).
            liveValues: () => (hasRun(run.state) ? simulation.client.displayValues() : null),
            screens: () => (hasRun(run.state) ? runOutput.screens : null),
            leds: () => (hasRun(run.state) ? runOutput.leds : null),
            onSelect: (id) => {
              selection.select(id);
              if (modes.explain) {
                modes.explainCardOpen = id !== null;
                modes.explainFromKeyboard = false;
              }
            },
            onHover: (target, at) => {
              hovered = target ? { target, x: at.x, y: at.y } : null;
              valueChipLink.fromBench = target?.type === 'component' ? target.id : null;
            },
            onStimulus: (id, stimulus, value) => run.setStimulus(id, stimulus, value),
            onProbePlaced: (probe, ref) =>
              probe === 'ch1' || probe === 'ch2'
                ? scope.setProbe(probe, ref)
                : isLogicChannel(probe)
                  ? logic.setProbe(probe, ref)
                  : meter.setProbe(probe, ref),
            // Read-only: no selecting, moving, wiring or deleting (#119).
            selectable: !readOnly,
          },
        );
        const canvas = controller.canvas;
        const gallery = params.get('gallery');
        canvas.setAttribute('role', 'application');
        canvas.setAttribute('aria-label', m['bench.canvas.label']());
        canvas.setAttribute('aria-roledescription', m['bench.canvas.roleDescription']());
        canvas.setAttribute('aria-describedby', 'bench-focus bench-keys-help');
        // I: back to the Parts list to add the next Component (#105).
        const toParts = (event: KeyboardEvent) => {
          if (event.key !== 'i' && event.key !== 'I') return;
          if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target))
            return;
          if (controller.status.placement || controller.status.wiring) return;
          event.preventDefault();
          focusPartsList();
        };
        canvas.addEventListener('keydown', toParts);
        cleanup.push(() => canvas.removeEventListener('keydown', toParts));
        // Phones (#107): a portrait Bench starts further back so the whole Board is in view.
        const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
        if (aspect > 0 && aspect < 1 && !gallery)
          controller.setCamera({
            distance: controller.getCamera().distance * Math.min(2.5, 1.2 / aspect),
          });
        cleanup.push(controller.subscribe((status) => (bench.status = status)));
        cleanup.push(installTestHooks(controller, editor.store, editor.history));
        if (gallery) showGallery(controller, editor.store, gallery);
        bench.controller = controller;
        cleanup.push(() => {
          bench.controller = null;
          controller.dispose();
        });
      } catch (error) {
        if (error instanceof scene.UnsupportedRendererError) bench.unsupported = true;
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

  $effect(() => {
    bench.controller?.setActive(active);
  });

  $effect(() => {
    bench.controller?.setSelected(selection.componentId);
  });

  $effect(() => {
    bench.controller?.setComponentInteractions(!modes.explain);
  });

  $effect(() => {
    bench.controller?.setProbes(
      meter.open ? { red: meter.red, black: meter.black } : { red: null, black: null },
    );
  });

  // Scope and logic analyser probes are part of the saved Circuit (#62, #249), so they show
  // whenever they are placed.
  $effect(() => {
    void editor.circuit;
    bench.controller?.setProbes({
      ch1: scope.probe('ch1'),
      ch2: scope.probe('ch2'),
      // The logic analyser's clips (#249), saved with the Circuit like the scope's.
      ...Object.fromEntries(LOGIC_CHANNELS.map((c) => [c, logic.probe(c)])),
    });
  });

  // Fault visuals follow the Run's Faults; only push them to the scene when they change.
  let lastVisuals = '';
  $effect(() => {
    const controller = bench.controller;
    const { faults, latest } = simulation.view;
    const state = faultVisuals(
      faults,
      editor.circuit,
      definitions,
      faults.length > 0 ? latest : null,
    );
    const key = JSON.stringify(state);
    if (!controller || key === lastVisuals) return;
    lastVisuals = key;
    controller.setFaultVisuals(state);
  });

  // Value chips (#251): the Component a chip in the code affects is ringed on the Bench.
  $effect(() => {
    const id = valueChipLink.fromCode;
    bench.controller?.setHighlights(id ? [{ componentId: id, kind: 'focus' }] : []);
  });

  // Sensors show their Stimuli on the Bench: light, heat, magnet and obstacle distance (#72, #73).
  $effect(() => {
    bench.controller?.setStimuli(run.stimulusValues());
  });

  // Tap and keyboard placement (#105, #107) need the Bench in view: close the Parts sheet.
  $effect(() => {
    const placement = bench.status?.placement;
    if (placement && (placement.tap || placement.mode === 'keyboard') && sheet.open === 'drawer')
      sheet.open = null;
  });

  // A Mission's Ghost hint (#48) and the auto-wire suggestion (#115): drawn on the Bench, never
  // written to the Circuit.
  $effect(() => {
    bench.controller?.setGhosts([...missionState.ghosts, ...wireAssist.ghosts]);
  });

  // Theme (#110) and quality level (#113) from Settings, applied without a reload.
  $effect(() => {
    bench.controller?.setTheme(preferences.benchTheme);
  });
  $effect(() => {
    bench.controller?.setQuality(preferences.quality);
  });

  // View toggles (#81): view state only.
  $effect(() => {
    bench.controller?.setWiresVisible(!benchView.wiresHidden);
  });
  $effect(() => {
    bench.controller?.setGhostBoard(benchView.ghostBoard);
  });

  // Auto-wire assist (#115): Wire ends snap further, never in exam mode.
  $effect(() => {
    bench.controller?.setWireSnap(autoWire.active ? ASSIST_SNAP_MM : null);
  });

  // Assembly (#83): solder blobs on soldered Pins.
  $effect(() => {
    bench.controller?.setSolderJoints(assembly.solderedPins);
  });

  /**
   * Delete or Backspace removes the selection from anywhere on the page, not just with
   * the Bench focused: e.g. straight after choosing a Component in the Components list.
   * Never while typing, in a dialog, or when something else has used the key.
   */
  function deleteKey(event: KeyboardEvent) {
    // Escape hides the name tooltip (WCAG 1.4.13).
    if (event.key === 'Escape') hovered = null;
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!active || readOnly || isTypingTarget(event.target)) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('dialog, [role="dialog"], [role="menu"], [role="listbox"]')) return;
    const controller = bench.controller;
    const selected = controller?.selection;
    if (!controller || !selected || (selected.components.length === 0 && !selected.wire)) return;
    event.preventDefault();
    // A board carrying a Shield asks what happens to the Shield first (#267).
    void deleteAskingAboutShields(editor.circuit, selected.components, (shields) =>
      controller.deleteSelection(shields),
    );
  }

  // Dropping a Sparkbench .json file on the Bench opens it (#44).
  let dragging = $state(false);

  function dragOver(event: DragEvent) {
    if (readOnly || !event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    dragging = true;
  }

  function drop(event: DragEvent) {
    dragging = false;
    const file = event.dataTransfer?.files[0];
    if (!file || readOnly) return;
    event.preventDefault();
    void importFile(editor, file);
  }
</script>

<svelte:window onkeydown={deleteKey} />

<div
  class="bench"
  class:dragging
  hidden={!active}
  data-testid="bench"
  role="presentation"
  ondragover={dragOver}
  ondragleave={() => (dragging = false)}
  ondrop={drop}
>
  <div class="canvas-host" bind:this={host}></div>
  {#if hoverText && tooltipAt}
    <!-- The mouse's view of the name; keyboard users hear it from the focus announcer. -->
    <div
      class="hover-name"
      data-testid="bench-hover-name"
      aria-hidden="true"
      style:left={`${tooltipAt.left}px`}
      style:top={`${tooltipAt.top}px`}
    >
      {hoverText}
    </div>
  {/if}
  {#if pinCalloutsView.shown}
    <!-- Pin callouts (#252): advice drawn over the Bench, never an edit. -->
    <PinCallouts controller={bench.controller} circuit={editor.circuit} {active} />
  {/if}
  <FaultLabels />
  <FocusAnnouncer />
  <QualityHint {active} />
  {#if loading}
    <div class="overlay-message loading-overlay">
      <LoadingIndicator
        title={m['bench.loading']()}
        detail={SCENE_STEPS[loadStep - 1]?.()}
        step={loadStep}
        steps={SCENE_STEPS.length}
        tone="overlay"
      />
    </div>
  {/if}
  {#if bench.unsupported}
    <div class="unsupported" data-testid="renderer-unsupported">
      <h2>{m['bench.unsupported.title']()}</h2>
      <p>{m['bench.unsupported.body']()}</p>
      <a href="https://get.webgl.org/webgl2/" target="_blank" rel="noopener noreferrer">
        {m['bench.unsupported.link']()}
      </a>
    </div>
  {/if}
  {#if debug && bench.status}
    <div class="debug" data-testid="debug-overlay" aria-live="off">
      <span data-testid="debug-backend" data-backend={bench.status.backend}>
        {m['bench.debug.backend']({ backend: bench.status.backend })}
      </span>
      <span>{m['bench.debug.fps']({ fps: bench.status.fps })}</span>
    </div>
  {/if}
</div>

<style>
  .bench {
    position: absolute;
    inset: 0;
    background: var(--color-bench-bg);
  }

  .bench.dragging {
    outline: 3px dashed var(--color-accent);
    outline-offset: -6px;
  }

  .bench[hidden] {
    display: none;
  }

  /* Matches the app's other tooltips (Tooltip.svelte). */
  .hover-name {
    position: absolute;
    z-index: 5;
    max-width: 13rem;
    padding: var(--space-1) var(--space-2);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: var(--color-text);
    color: var(--color-surface);
    box-shadow: var(--shadow-md);
    font-size: var(--font-size-sm);
    line-height: 1.3;
    overflow-wrap: break-word;
    pointer-events: none;
  }

  .canvas-host {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }

  .canvas-host :global(.bench-canvas:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: -3px;
  }

  .overlay-message {
    position: absolute;
    inset: auto 0 50% 0;
    margin: 0;
    text-align: center;
    color: var(--color-overlay-text);
  }

  /* Below the middle, clear of the empty Bench's start card, which sits at the top. */
  .loading-overlay {
    inset: 55% 0 auto 0;
  }

  .unsupported {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-2);
    max-width: 36rem;
    margin: 0 auto;
    padding: var(--space-5);
    color: var(--color-overlay-text);
  }

  .unsupported h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }

  .unsupported a {
    /* Its own line, not a link in a sentence: a full-size touch target (WCAG 2.5.8). */
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    min-height: 24px;
    color: var(--color-overlay-text);
  }

  .debug {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
    display: flex;
    flex-direction: column;
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    background: var(--color-overlay-bg);
    color: var(--color-overlay-text);
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    pointer-events: none;
  }
</style>
