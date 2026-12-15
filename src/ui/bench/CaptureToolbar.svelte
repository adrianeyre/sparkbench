<!--
  Screenshot and GIF export (#111), as two icon buttons on the Run row (their
  names are their labels). "Save picture" downloads the Bench view as
  a PNG the size of the canvas; "Record GIF" records up to GIF_LIMITS.maxSeconds
  of the Run (starting it if needed) and downloads it. In-browser only.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import Spinner from '../loading/Spinner.svelte';
  import { GIF_LIMITS } from '../capture/gif';
  import { gifRecording, saveScreenshot } from '../capture/capture.svelte';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { formatFixed } from '../number-format';
  import { bench } from './benchState.svelte';
  import { editor } from '../editor.svelte';
  import { views } from '../session.svelte';
  import { captureFileName } from '../capture/capture.svelte';

  interface Props {
    run: RunController;
  }
  let { run }: Props = $props();

  let busy = $state(false);
  let status = $state('');

  /**
   * The picture of the view on screen. The 3D Bench is hidden behind the
   * Schematic and PCB views (its canvas is collapsed), so those views save
   * their own drawing instead of an empty frame.
   */
  async function saveView(): Promise<void> {
    if (views.view === 'schematic') {
      const [{ definitions }, { layoutSchematic }, svg] = await Promise.all([
        import('../../model'),
        import('../../model/schematic/layout'),
        import('../schematic/schematic-svg'),
      ]);
      const layout = layoutSchematic(editor.circuit, definitions);
      const document = svg.schematicSvg(
        layout,
        editor.circuit.components,
        definitions,
        m['schematic.exportTitle'](),
      );
      svg.download(
        await svg.svgToPng(document, svg.pngSize(layout)),
        captureFileName(new Date(), 'png'),
      );
      return;
    }
    if (views.view === 'pcb') {
      const [{ definitions }, { layoutPcb }, { pcbPng }, { download }] = await Promise.all([
        import('../../model'),
        import('../../model/pcb/layout'),
        import('../pcb/pcb-image'),
        import('../schematic/schematic-svg'),
      ]);
      download(
        await pcbPng(layoutPcb(editor.circuit, definitions)),
        captureFileName(new Date(), 'png'),
      );
      return;
    }
    const controller = bench.controller;
    if (!controller) throw new Error('No Bench');
    await saveScreenshot(controller);
  }

  async function screenshot() {
    if (busy) return;
    if ((views.view === 'bench' && !bench.controller) || views.view === 'arena') return;
    busy = true;
    try {
      await saveView();
      status = m['capture.screenshotSaved']();
    } catch {
      status = m['capture.failed']();
    } finally {
      busy = false;
    }
  }

  async function record() {
    const controller = bench.controller;
    if (!controller) return;
    if (gifRecording.recording) {
      gifRecording.stop();
      return;
    }
    status = m['capture.recording']({ seconds: GIF_LIMITS.maxSeconds });
    // A GIF of a Run: start one if the Circuit isn't running yet.
    if (run.state !== 'running') void run.run();
    try {
      await gifRecording.start(controller);
      status = m['capture.gifSaved']();
    } catch {
      status = m['capture.failed']();
    }
  }
</script>

<div class="toolbar" role="toolbar" aria-label={m['capture.toolbar.label']()}>
  <button
    type="button"
    class="icon-button"
    data-testid="capture-png"
    aria-label={m['capture.screenshot']()}
    data-tooltip={m['capture.screenshot']()}
    disabled={(views.view === 'bench' && !bench.controller) ||
      views.view === 'arena' ||
      busy ||
      gifRecording.recording}
    aria-busy={busy ? 'true' : undefined}
    onclick={screenshot}
  >
    {#if busy}
      <Spinner />
    {:else}
      <!-- A camera. -->
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path
          d="M4 8h3l2-3h6l2 3h3v11H4z"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        />
        <circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2" />
      </svg>
    {/if}
  </button>
  <button
    type="button"
    class="icon-button"
    data-testid="capture-gif"
    aria-pressed={gifRecording.recording}
    aria-label={gifRecording.recording
      ? m['capture.stopGif']({ seconds: formatFixed(gifRecording.elapsed, 1) })
      : m['capture.gif']({ seconds: GIF_LIMITS.maxSeconds })}
    disabled={!bench.controller || (views.view !== 'bench' && !gifRecording.recording)}
    data-tooltip={m['capture.gifLimits']({
      seconds: GIF_LIMITS.maxSeconds,
      megabytes: GIF_LIMITS.maxBytes / (1024 * 1024),
    })}
    onclick={record}
  >
    {#if gifRecording.recording}
      <!-- Stop: a square, with the time recorded so far. -->
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor" />
      </svg>
      <span aria-hidden="true">
        {m['capture.elapsed']({ seconds: formatFixed(gifRecording.elapsed, 1) })}
      </span>
    {:else}
      <!-- Record: a dot in a ring. -->
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2" />
        <circle cx="12" cy="12" r="4" fill="currentColor" />
      </svg>
    {/if}
  </button>
  <p class="visually-hidden" role="status" data-testid="capture-status">{status}</p>
</div>

<style>
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
  }

  /* Icon-only, like the full-screen toggle beside them, so the Run row stays one row. */
  button {
    gap: var(--space-1);
    padding-inline: var(--space-2);
    min-width: var(--size-target);
  }
</style>
