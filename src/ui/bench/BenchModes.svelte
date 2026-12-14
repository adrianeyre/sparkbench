<!--
  Toggles for the Bench's modes: Explain mode (#42), the multimeter (#41), the
  oscilloscope (#62), the logic analyser (#249), live graphs (#64), the Serial monitor (#101, once there
  is a microcontroller Board), the Network monitor (#179, once there is a
  Wi-Fi board), the SD card panel (#248, once there is a microSD card
  module), Challenges (#55, #56) and Assembly
  (#83), each a toggle button (aria-pressed), and "Why isn't it working?"
  (#86). The Wire tool is in the Edit toolbar (#28). Each has a line icon
  (ToolIcon) and shows its name as a tooltip; on a narrow tools row only the
  icons show, though "Why isn't it working?" keeps its name for longer.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import ToolIcon from '../ToolIcon.svelte';
  import { assembly } from '../assembly/assembly.svelte';
  import { diagnostics } from '../diagnostics/diagnostics.svelte';
  import { definitions, RADIO_MODULE_IDS } from '../../model';
  import { editor } from '../editor.svelte';
  import { usesFieldBus } from '../code/field-bus';
  import { graphs, logic, meter, modes, runOutput, scope, serial } from '../session.svelte';

  /** The Serial monitor toggle shows once there is a microcontroller Board (#101). */
  const hasBoard = $derived(
    editor.circuit.components.some((c) => definitions.component(c.definitionId)?.program),
  );

  /**
   * The Network monitor toggle shows once there is a Wi-Fi board (#179), or a
   * part on an RS-485 or CAN bus, or once such frames have been seen (#270).
   */
  const hasWifi = $derived(
    editor.circuit.components.some((c) => {
      const definition = definitions.component(c.definitionId);
      return definition?.board?.wifi === true || usesFieldBus(definition);
    }) || runOutput.frames.length > 0,
  );

  /** #279: the pretend computer toggle shows once there is a native-USB board. */
  const hasUsbHid = $derived(
    editor.circuit.components.some((c) => definitions.component(c.definitionId)?.board?.usbHid),
  );

  /** The SD card panel's toggle shows once there is a microSD card module (#248). */
  const hasSdCard = $derived(
    editor.circuit.components.some((c) => c.definitionId === 'microsd-module'),
  );

  /** And once there is a radio module (#223): it lists the Radio link's messages. */
  const hasRadio = $derived(
    editor.circuit.components.some((c) => RADIO_MODULE_IDS.includes(c.definitionId)),
  );

  function toggleExplain() {
    modes.explain = !modes.explain;
    if (!modes.explain) modes.explainCardOpen = false;
  }
</script>

<div class="modes" role="group" aria-label={m.bench_modes_label()}>
  <button
    type="button"
    aria-pressed={modes.explain}
    data-testid="explain-toggle"
    onclick={toggleExplain}
    data-tooltip={m.explain_toggle()}
  >
    <ToolIcon name="explain" />
    <span class="label">{m.explain_toggle()}</span>
  </button>
  <button
    type="button"
    aria-pressed={meter.open}
    data-testid="meter-toggle"
    onclick={() => meter.setOpen(!meter.open)}
    data-tooltip={m.meter_toggle()}
  >
    <ToolIcon name="meter" />
    <span class="label">{m.meter_toggle()}</span>
  </button>
  <button
    type="button"
    aria-pressed={scope.open}
    data-testid="scope-toggle"
    onclick={() => (scope.open = !scope.open)}
    data-tooltip={m['scope.toggle']()}
  >
    <ToolIcon name="scope" />
    <span class="label">{m['scope.toggle']()}</span>
  </button>
  <button
    type="button"
    aria-pressed={logic.open}
    data-testid="logic-toggle"
    onclick={() => (logic.open = !logic.open)}
    data-tooltip={m['logic.toggle']()}
  >
    <ToolIcon name="logic" />
    <span class="label">{m['logic.toggle']()}</span>
  </button>
  <button
    type="button"
    aria-pressed={graphs.open}
    data-testid="graphs-toggle"
    onclick={() => (graphs.open = !graphs.open)}
    data-tooltip={m['graphs.toggle']()}
  >
    <ToolIcon name="graphs" />
    <span class="label">{m['graphs.toggle']()}</span>
  </button>
  {#if hasBoard}
    <button
      type="button"
      aria-pressed={serial.open}
      data-testid="serial-toggle"
      onclick={() => (serial.open = !serial.open)}
      data-tooltip={m['serial.toggle']()}
    >
      <ToolIcon name="serial" />
      <span class="label">{m['serial.toggle']()}</span>
    </button>
  {/if}
  {#if hasWifi || hasRadio}
    <button
      type="button"
      aria-pressed={runOutput.networkOpen}
      data-testid="network-toggle"
      onclick={() => (runOutput.networkOpen = !runOutput.networkOpen)}
      data-tooltip={m['network.toggle']()}
    >
      <ToolIcon name="network" />
      <span class="label">{m['network.toggle']()}</span>
    </button>
  {/if}
  {#if hasUsbHid}
    <button
      type="button"
      aria-pressed={runOutput.computerOpen}
      data-testid="computer-toggle"
      onclick={() => (runOutput.computerOpen = !runOutput.computerOpen)}
      data-tooltip={m['computer.toggle']()}
    >
      <span aria-hidden="true">▭</span>
      <span class="label">{m['computer.toggle']()}</span>
    </button>
  {/if}
  {#if hasSdCard}
    <button
      type="button"
      aria-pressed={runOutput.sdCardOpen}
      data-testid="sd-card-toggle"
      onclick={() => (runOutput.sdCardOpen = !runOutput.sdCardOpen)}
      data-tooltip={m['sdCard.toggle']()}
    >
      <ToolIcon name="sdCard" />
      <span class="label">{m['sdCard.toggle']()}</span>
    </button>
  {/if}
  <button
    type="button"
    aria-pressed={modes.challengesOpen}
    data-testid="challenges-toggle"
    onclick={() => (modes.challengesOpen = !modes.challengesOpen)}
    data-tooltip={m.challenges_toggle()}
  >
    <ToolIcon name="challenges" />
    <span class="label">{m.challenges_toggle()}</span>
  </button>
  <button
    type="button"
    aria-pressed={modes.assemblyOpen || assembly.active}
    data-testid="assembly-toggle"
    onclick={() => (modes.assemblyOpen = !(modes.assemblyOpen || assembly.active))}
    data-tooltip={m['assembly.toggle']()}
  >
    <ToolIcon name="assembly" />
    <span class="label">{m['assembly.toggle']()}</span>
  </button>
  <button
    type="button"
    aria-pressed={diagnostics.open}
    data-testid="diagnostics-button"
    onclick={() => (diagnostics.open ? diagnostics.close() : diagnostics.check())}
    data-tooltip={m['diagnose.button']()}
  >
    <ToolIcon name="diagnose" />
    <!-- The beginner's way out when a Circuit misbehaves: its name stays on show while there's room. -->
    <span class="label label-keep">{m['diagnose.button']()}</span>
  </button>
</div>
{#if modes.explain}
  <p class="hint" role="status">{m.explain_hint()}</p>
{/if}

<style>
  .modes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  /*
   * When the tools row is too narrow for every label, the modes show just their icons
   * (the name stays for screen readers, and shows as a tooltip) so the row fits on one line.
   */
  @container tools (max-width: 90rem) {
    .label:not(.label-keep) {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    .modes button {
      min-width: var(--size-target);
    }
  }

  @container tools (max-width: 60rem) {
    .label-keep {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }

  .hint {
    flex-basis: 100%;
    margin: var(--space-1) 0 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }
</style>
