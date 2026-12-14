<!--
  Editing actions for the Bench (#26, #27, #28): the Select tool, draw a Wire, and rotate,
  duplicate or delete the selection. Each has a keyboard shortcut on the Bench
  too (W is taken by the camera, so wiring starts here or by clicking a free Hole).
  The Select tool stops anything waiting for a Hole and keeps clicks to selecting,
  so a click on a placed Component edits it instead of starting something new.
  On a perfboard (#104): solder or desolder the selection's Pins, and the Solder
  bridge tool, which joins (or splits) two neighbouring Pads. These show only
  while a Board with Pads is on the Bench, so the toolbar stays short otherwise.
  On a stripboard (#268): the Cut track tool, which cuts the copper strip at a
  Hole (or mends a cut), and Underside, which turns the view to the copper side
  where the tracks and cuts are. Both show only while a stripboard is on the Bench.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { bench } from './benchState.svelte';
  import { editor } from '../editor.svelte';
  import { deleteAskingAboutShields } from '../shields/shield-prompt.svelte';
  import ToolIcon from '../ToolIcon.svelte';

  const selection = $derived(bench.status?.selection);
  const components = $derived(selection?.components.length ?? 0);
  const anything = $derived(components > 0 || !!selection?.wire);
  const wiring = $derived(bench.status?.tool === 'wire');
  const bridging = $derived(bench.status?.tool === 'bridge');
  const cutting = $derived(bench.status?.tool === 'cut');
  const underside = $derived(!!bench.status?.underside);
  const solder = $derived(bench.status?.solder);
  const placing = $derived(!!bench.status?.placement);
  /** Something waiting for a Hole: a placement, Wire, bridge, copy or probe. Cancel stops it (Esc on a keyboard). */
  const pending = $derived(
    placing ||
      wiring ||
      bridging ||
      cutting ||
      !!bench.status?.duplicating ||
      !!bench.status?.probe,
  );
  /** Shown pressed only while it is what a click does: nothing else is waiting. */
  const selecting = $derived(!!bench.status?.selectOnly && !pending);

  /** On: stop whatever is waiting, so clicks select. Pressed again: back to building. */
  function toggleSelect() {
    bench.controller?.setSelectOnly(!selecting);
  }

  /**
   * The Wire tool stays on for one Wire after another until pressed again or
   * Escape. From the keyboard it shows a Hole cursor; a tap or click doesn't (#107).
   */
  function toggleWiring(event: MouseEvent) {
    bench.controller?.setTool(
      wiring ? 'select' : 'wire',
      event.detail === 0 ? 'keyboard' : 'pointer',
    );
  }

  /** Deletes the selection, asking first about a Shield on a selected board (#267). */
  function deleteSelected() {
    const controller = bench.controller;
    if (!controller) return;
    void deleteAskingAboutShields(editor.circuit, controller.selection.components, (shields) =>
      controller.deleteSelection(shields),
    );
  }

  function rotate() {
    if (placing) bench.controller?.rotatePlacement();
    else bench.controller?.rotateSelection();
  }

  function cancel() {
    const c = bench.controller;
    if (!c) return;
    c.cancelPlacement();
    c.cancelWire();
    c.cancelDuplicate();
    c.cancelProbePlacement();
  }

  /** The Cut track tool stays on too, one cut after another, until pressed again or Escape. */
  function toggleCutting(event: MouseEvent) {
    bench.controller?.setTool(
      cutting ? 'select' : 'cut',
      event.detail === 0 ? 'keyboard' : 'pointer',
    );
  }

  /** Looks up at the stripboard's copper side, or back to the usual view. */
  function toggleUnderside() {
    bench.controller?.viewUnderside(!underside);
  }

  /** The Solder bridge tool works the same way, one bridge after another. */
  function toggleBridging(event: MouseEvent) {
    bench.controller?.setTool(
      bridging ? 'select' : 'bridge',
      event.detail === 0 ? 'keyboard' : 'pointer',
    );
  }
</script>

<div class="toolbar" role="toolbar" aria-label={m['bench.edit.label']()}>
  <button
    class="icon-button"
    type="button"
    disabled={!bench.controller}
    aria-pressed={selecting}
    data-testid="select-tool"
    onclick={toggleSelect}
    aria-label={m['bench.edit.select']()}
    data-tooltip={m['bench.edit.selectHint']()}
  >
    <ToolIcon name="select" />
  </button>
  <button
    class="icon-button"
    type="button"
    disabled={!bench.controller}
    aria-pressed={wiring}
    data-testid="wire-tool"
    onclick={toggleWiring}
    aria-label={m['bench.edit.wire']()}
    data-tooltip={m['bench.edit.wire']()}
  >
    <ToolIcon name="wire" />
  </button>
  {#if solder?.available || bridging}
    <button
      type="button"
      disabled={!bench.controller}
      aria-pressed={bridging}
      title={m['bench.edit.bridgeHint']()}
      data-testid="bridge-tool"
      onclick={toggleBridging}
    >
      {m['bench.edit.bridge']()}
    </button>
  {/if}
  {#if solder?.cuttable || cutting}
    <button
      type="button"
      disabled={!bench.controller}
      aria-pressed={cutting}
      title={m['bench.edit.cutHint']()}
      data-testid="cut-tool"
      onclick={toggleCutting}
    >
      {m['bench.edit.cut']()}
    </button>
    <button
      type="button"
      disabled={!bench.controller}
      aria-pressed={underside}
      title={m['bench.edit.undersideHint']()}
      data-testid="underside"
      onclick={toggleUnderside}
    >
      {m['bench.edit.underside']()}
    </button>
  {/if}
  <button
    class="icon-button"
    type="button"
    disabled={components === 0 && !placing}
    aria-keyshortcuts="R"
    data-testid="rotate"
    onclick={rotate}
    aria-label={m['bench.edit.rotate']()}
    data-tooltip={m['bench.edit.rotate']()}
  >
    <ToolIcon name="rotate" />
  </button>
  <button
    class="icon-button"
    type="button"
    disabled={components === 0}
    aria-keyshortcuts="Control+D Meta+D"
    onclick={() => bench.controller?.duplicateSelection('keyboard')}
    aria-label={m['bench.edit.duplicate']()}
    data-tooltip={m['bench.edit.duplicate']()}
  >
    <ToolIcon name="duplicate" />
  </button>
  <button
    class="icon-button"
    type="button"
    disabled={!anything}
    aria-keyshortcuts="Delete Backspace"
    onclick={() => deleteSelected()}
    aria-label={m['bench.edit.delete']()}
    data-tooltip={m['bench.edit.delete']()}
  >
    <ToolIcon name="delete" />
  </button>
  {#if solder?.available}
    <button
      type="button"
      disabled={!solder?.canSolder}
      title={m['bench.edit.solderHint']()}
      data-testid="solder"
      onclick={() => bench.controller?.solderSelection()}
    >
      {m['bench.edit.solder']()}
    </button>
    <button
      type="button"
      disabled={!solder?.canDesolder}
      title={m['bench.edit.desolderHint']()}
      data-testid="desolder"
      onclick={() => bench.controller?.desolderSelection()}
    >
      {m['bench.edit.desolder']()}
    </button>
  {/if}
  <!-- Always laid out, hidden when nothing is pending, so the toolbar never reflows (and the
       Bench never moves) when a placement starts. An icon, so the build cluster stays one row. -->
  <button
    type="button"
    class="cancel icon-button"
    class:idle={!pending}
    aria-keyshortcuts="Escape"
    data-testid={pending ? 'cancel-pending' : undefined}
    disabled={!pending}
    aria-hidden={!pending}
    onclick={cancel}
    aria-label={m['bench.edit.cancel']()}
    data-tooltip={m['bench.edit.cancel']()}
  >
    <ToolIcon name="cancel" />
  </button>
</div>

<style>
  .cancel.idle {
    visibility: hidden;
  }

  /* Icon-only: the name is the aria-label, shown as a tooltip on hover. */
  .icon-button {
    min-width: var(--size-target);
    padding-inline: var(--space-2);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }
</style>
