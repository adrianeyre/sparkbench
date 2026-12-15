<!--
  The PCB view (#116): an illustrative board generated from the Circuit's
  netlist, previewed in 3D (traces on both layers, pads, vias, silkscreen),
  with a flat picture when 3D isn't available, and a PNG export. Not
  manufacturing output.
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import { definitions } from '../../model';
  import { layoutPcb } from '../../model/pcb/layout';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { PREVIEW_STEPS } from '../loading/steps';
  import type { PcbPreview, PcbViewPreset } from '../../scene/pcb/preview';
  import type { CircuitState } from '../circuit-state.svelte';
  import { download } from '../schematic/schematic-svg';
  import { drawPcb, pcbImageSize, pcbPng, PCB_PNG_PX_PER_MM } from './pcb-image';
  import { wheelPixels, wheelZoom } from '../wheel-zoom';

  interface Props {
    editor: CircuitState;
  }
  let { editor }: Props = $props();

  type Preview = PcbPreview;
  type Preset = PcbViewPreset;

  const layout = $derived(layoutPcb(editor.circuit, definitions));
  const png = $derived(pcbImageSize(layout));
  const empty = $derived(editor.circuit.components.length === 0);

  let host = $state<HTMLElement | null>(null);
  let flat = $state<HTMLCanvasElement | null>(null);
  let preview = $state.raw<Preview | null>(null);
  /** 'loading' until the 3D preview is ready; 'flat' when it can't start. */
  let mode = $state<'loading' | '3d' | 'flat'>('loading');
  /** Which of PREVIEW_STEPS the 3D preview is on while it loads. */
  let loadStep = $state(1);
  let disposed = false;

  $effect(() => {
    if (!host || preview || mode !== 'loading') return;
    const target = host;
    void import('../../scene/pcb/preview')
      .then(({ PcbPreview }) => {
        loadStep = 2;
        return PcbPreview.create();
      })
      .then((created) => {
        if (disposed) return created.dispose();
        created.canvas.classList.add('pcb-canvas');
        created.canvas.dataset.testid = 'pcb-canvas';
        target.append(created.canvas);
        created.canvas.addEventListener('pointerdown', onPointerDown);
        created.canvas.addEventListener('pointermove', onPointerMove);
        created.canvas.addEventListener('pointerup', () => (drag = null));
        // Not passive, so the page doesn't scroll as well as the board zooming.
        created.canvas.addEventListener('wheel', onWheel, { passive: false });
        preview = created;
        mode = '3d';
        resize();
      })
      .catch(() => (mode = 'flat'));
  });

  $effect(() => {
    if (preview) preview.setLayout(layout);
  });

  // The flat picture, when there's no 3D.
  $effect(() => {
    if (mode !== 'flat' || !flat) return;
    const size = pcbImageSize(layout);
    flat.width = size.width;
    flat.height = size.height;
    const context = flat.getContext('2d');
    if (context) drawPcb(context, layout, PCB_PNG_PX_PER_MM);
  });

  function resize() {
    if (!preview || !host) return;
    preview.resize(host.clientWidth, Math.max(240, host.clientHeight));
  }

  $effect(() => {
    if (!host) return;
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    return () => observer.disconnect();
  });

  onDestroy(() => {
    disposed = true;
    preview?.dispose();
  });

  let drag: { x: number; y: number } | null = null;
  function onPointerDown(event: PointerEvent) {
    drag = { x: event.clientX, y: event.clientY };
    (event.currentTarget as HTMLElement | null)?.setPointerCapture(event.pointerId);
  }
  function onPointerMove(event: PointerEvent) {
    if (!drag || !preview) return;
    preview.orbit(event.clientX - drag.x, event.clientY - drag.y);
    drag = { x: event.clientX, y: event.clientY };
  }
  /** The mouse wheel moves the camera closer to the board or further away. */
  const ZOOM_RANGE = { min: 0.5, max: 6 };
  let zoom = $state(1);
  function onWheel(event: WheelEvent) {
    if (!preview || event.deltaY === 0) return;
    event.preventDefault();
    const pixels = wheelPixels(event.deltaY, event.deltaMode, host?.clientHeight);
    preview.setZoom(wheelZoom(preview.zoom, pixels, ZOOM_RANGE));
    zoom = preview.zoom;
  }
  const presets: { id: Preset; name: () => string }[] = [
    { id: 'angled', name: m['pcb.view.angled'] },
    { id: 'top', name: m['pcb.view.top'] },
    { id: 'bottom', name: m['pcb.view.bottom'] },
  ];

  let exporting = $state(false);
  async function savePng() {
    exporting = true;
    try {
      download(await pcbPng(layout), 'sparkbench-pcb.png');
    } finally {
      exporting = false;
    }
  }

  const summary = $derived(
    m['pcb.summary']({
      width: layout.width.toFixed(1),
      height: layout.height.toFixed(1),
      parts: layout.footprints.length,
      nets: layout.nets.length,
      vias: layout.vias.length,
    }),
  );
</script>

<section class="pcb" aria-labelledby="pcb-heading" data-testid="pcb-view">
  <div class="bar">
    <h2 id="pcb-heading">{m['pcb.heading']()}</h2>
    <div class="actions">
      {#if mode === '3d'}
        <div class="presets" role="group" aria-label={m['pcb.views']()}>
          <button type="button" data-testid="pcb-turn-left" onclick={() => preview?.orbit(-40, 0)}>
            <span aria-hidden="true">⟲</span>
            {m['pcb.turnLeft']()}
          </button>
          <button type="button" data-testid="pcb-turn-right" onclick={() => preview?.orbit(40, 0)}>
            <span aria-hidden="true">⟳</span>
            {m['pcb.turnRight']()}
          </button>
          {#each presets as preset (preset.id)}
            <button
              type="button"
              data-testid="pcb-view-{preset.id}"
              onclick={() => preview?.setView(preset.id)}
            >
              {preset.name()}
            </button>
          {/each}
        </div>
      {/if}
      <button
        type="button"
        data-testid="pcb-export-png"
        disabled={exporting || empty}
        onclick={() => void savePng()}
      >
        {m['pcb.exportPng']()}
      </button>
      <span class="hint" data-testid="pcb-png-size">
        {m['pcb.pngSize']({ width: png.width, height: png.height })}
      </span>
    </div>
  </div>
  <p class="hint">{m['pcb.illustrative']()}</p>
  {#if empty}
    <p class="hint">{m['pcb.empty']()}</p>
  {:else}
    <p
      class="summary"
      data-testid="pcb-summary"
      data-footprints={layout.footprints.length}
      data-traces={layout.traces.length}
      data-unrouted={layout.unrouted.length}
    >
      {summary}
    </p>
    {#if layout.unrouted.length > 0}
      <p class="hint" role="status">{m['pcb.unrouted']({ count: layout.unrouted.length })}</p>
    {/if}
  {/if}
  <div
    class="stage"
    bind:this={host}
    role="img"
    aria-label={`${m['pcb.label']()} ${summary}`}
    data-mode={mode}
    data-zoom={zoom}
    data-testid="pcb-stage"
  >
    {#if mode === 'flat'}
      <canvas bind:this={flat} class="flat" data-testid="pcb-flat"></canvas>
    {:else if mode === 'loading'}
      <div class="hint">
        <LoadingIndicator
          title={m['loading.named']({ name: m['view.pcb']() })}
          detail={PREVIEW_STEPS[loadStep - 1]?.()}
          step={loadStep}
          steps={PREVIEW_STEPS.length}
          tone="overlay"
        />
      </div>
    {/if}
  </div>
</section>

<style>
  .pcb {
    display: grid;
    grid-template-rows: auto auto auto 1fr;
    gap: var(--space-2);
    height: 100%;
    min-height: 0;
    padding: var(--space-3);
    background: var(--color-surface);
  }

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  .actions,
  .presets {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  .hint,
  .summary {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .summary {
    color: var(--color-text);
  }

  .stage {
    position: relative;
    min-height: 240px;
    overflow: hidden;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-pcb-stage);
    touch-action: none;
    cursor: grab;
  }

  .stage:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  .stage :global(.pcb-canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .flat {
    display: block;
    max-width: 100%;
    margin: auto;
  }

  button {
    min-width: var(--size-target);
    font-size: var(--font-size-sm);
  }
</style>
