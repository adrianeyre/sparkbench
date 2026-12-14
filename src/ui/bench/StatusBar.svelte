<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { definitions, wireColour } from '../../model';
  import { text } from '../componentText';
  import { editor } from '../editor.svelte';
  import { componentName } from '../labels';
  import { colourName } from '../wireText';
  import { pinName } from '../pinText';
  import { bench } from './benchState.svelte';
  import { cutAnnouncement } from './cut-tool';

  const message = $derived.by(() => {
    const status = bench.status;
    const placement = status?.placement;
    if (placement) {
      const name = text(definitions.requireComponent(placement.definitionId).nameKey);
      if (placement.mode === 'keyboard') return m['bench.status.placingKeyboard']({ name });
      return placement.tap
        ? m['bench.status.placingTap']({ name })
        : m['bench.status.placingPointer']({ name });
    }
    if (status?.duplicating) return m['bench.status.duplicating']();
    const pinMove = status?.pinMove;
    if (pinMove) {
      const c = editor.circuit.components.find((x) => x.id === pinMove.componentId);
      const name = c ? (c.label ?? componentName(c.definitionId)) : '';
      const pin = c ? pinName(c.definitionId, pinMove.pinId) : pinMove.pinId;
      return pinMove.mode === 'keyboard'
        ? m['bench.status.movingPinKeyboard']({ name, pin, hole: pinMove.holeId ?? '' })
        : m['bench.status.movingPin']({ name, pin });
    }
    const wiring = status?.wiring;
    if (wiring?.kind === 'cut')
      return wiring.mode === 'keyboard'
        ? m['bench.status.cutStartKeyboard']()
        : m['bench.status.cutStart']();
    if (wiring?.kind === 'bridge') {
      if (wiring.started)
        return wiring.mode === 'keyboard'
          ? m['bench.status.bridgeEndKeyboard']()
          : m['bench.status.bridgeEnd']();
      return wiring.mode === 'keyboard'
        ? m['bench.status.bridgeStartKeyboard']()
        : m['bench.status.bridgeStart']();
    }
    if (wiring) {
      if (wiring.started)
        return wiring.mode === 'keyboard'
          ? m['bench.status.wiringEndKeyboard']()
          : m['bench.status.wiringEnd']();
      return wiring.mode === 'keyboard'
        ? m['bench.status.wiringStartKeyboard']()
        : m['bench.status.wiringStart']();
    }
    const selection = status?.selection;
    if (selection?.wire) {
      const wire = editor.circuit.wires.find((w) => w.id === selection.wire);
      const colour = wire ? wireColour(wire.colour) : undefined;
      return m['bench.status.selectedWire']({ colour: colour ? colourName(colour) : '' });
    }
    if (selection && selection.components.length === 1) {
      const c = editor.circuit.components.find((x) => x.id === selection.components[0]);
      if (c)
        return m['bench.status.selectedOne']({ name: c.label ?? componentName(c.definitionId) });
    }
    if (selection && selection.components.length > 1)
      return m['bench.status.selectedMany']({ count: selection.components.length });
    if (status?.selectOnly) return m['bench.status.selecting']();
    return m['bench.status.ready']();
  });
  const invalid = $derived.by(() => {
    const status = bench.status;
    if (!status) return false;
    if (status.placement) return status.placement.mode === 'keyboard' && !status.placement.valid;
    if (status.duplicating) return !status.duplicating.valid;
    if (status.pinMove) return !status.pinMove.valid;
    if (status.wiring) return !status.wiring.valid;
    return status.moveInvalid;
  });

  // A tap that zoomed in on dense Holes instead of picking one says so (#107).
  let assisted = $state(false);
  let seenAssists = 0;
  $effect(() => {
    const count = bench.status?.zoomAssists ?? 0;
    if (count === seenAssists) return;
    seenAssists = count;
    assisted = true;
    const timer = setTimeout(() => (assisted = false), 4000);
    return () => clearTimeout(timer);
  });

  // Each Track cut made or mended is announced for a few seconds (#268).
  let cutNews = $state<string | null>(null);
  let seenCut: unknown = null;
  $effect(() => {
    const cut = bench.status?.lastCut ?? null;
    if (cut === seenCut) return;
    seenCut = cut;
    if (!cut) return;
    cutNews = cutAnnouncement(cut);
    const timer = setTimeout(() => (cutNews = null), 4000);
    return () => clearTimeout(timer);
  });

  // A refused move or rotation is announced for a few seconds (#26).
  let refused = $state(false);
  let seen = 0;
  $effect(() => {
    const count = bench.status?.refusal?.count ?? 0;
    if (count === seen) return;
    seen = count;
    refused = true;
    const timer = setTimeout(() => (refused = false), 3000);
    return () => clearTimeout(timer);
  });
</script>

<div class="status" role="status" aria-live="polite" data-testid="bench-status">
  <!-- A warning comes first, so a long message never pushes it out of view. -->
  {#if invalid}
    <span class="invalid">{m['bench.status.invalid']()}</span>
  {:else if refused}
    <span class="invalid" data-testid="refused">{m['bench.status.refused']()}</span>
  {/if}
  <span>{message}</span>
  {#if cutNews}
    <span data-testid="cut-news">{cutNews}</span>
  {/if}
  {#if assisted}
    <span data-testid="zoom-assist">{m['bench.focus.zoomAssist']()}</span>
  {/if}
</div>

<style>
  .status {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
    padding: var(--space-1) var(--space-3);
    color: var(--color-text-muted);
  }

  /*
   * Wide screens: one flow of text, at most two lines tall, so the status bar
   * (and the 3D view above it) keeps its size while hints come and go. The live
   * region still announces every word.
   */
  @media (min-width: 768px) {
    .status {
      display: block;
      max-height: 2lh;
      overflow: hidden;
      padding-block: 0;
    }

    .status > span:not(:last-child) {
      margin-inline-end: var(--space-3);
    }
  }

  .invalid {
    color: var(--color-danger);
    font-weight: 600;
  }
</style>
