<!--
  The Network monitor (#179, ADR-0064): every request a Wi-Fi board makes to
  the pretend server during the Run, newest last, with its simulated time,
  board, method, path, body and status. Nothing leaves the browser: the server
  lives in the solver worker. Like the Serial monitor it is a polite live log,
  belongs to the Run (a new Run and Reset clear it) and has a Clear button.
  It also lists the RS-485 and CAN frames between parts on the Bench (#270),
  with who sent each, its identifier and data, and whether it got through.
-->
<script lang="ts">
  import type { Component } from '../../model/circuit';
  import { m } from '../../paraglide/messages.js';
  import { componentName } from '../labels';
  import type { RunOutput } from '../simulation/run-output.svelte';
  import type { BusFrameEntry } from '../simulation/run-output';
  import RadioPanel from './RadioPanel.svelte';

  interface Props {
    output: RunOutput;
    components: readonly Component[];
    /** Whether a Wi-Fi board is in the Circuit: its requests to the pretend server show. */
    wifi?: boolean;
    /** Whether a radio module is in the Circuit (#223): the Radio link's messages show. */
    radio?: boolean;
    /** Sends text from the pretend phone to an HC-05 (#247). */
    onsend?: (componentId: string, text: string) => boolean;
  }

  let { output, components, wifi = true, radio = false, onsend }: Props = $props();

  const nameOf = (id: string) => {
    const component = components.find((c) => c.id === id);
    return component ? (component.label ?? componentName(component.definitionId)) : id;
  };
  const time = (seconds: number) => m['serial.time']({ seconds: seconds.toFixed(3) });

  // ---- RS-485 and CAN frames (#270) ----
  const hexByte = (b: number) => b.toString(16).toUpperCase().padStart(2, '0');
  const frameId = (f: BusFrameEntry) =>
    f.canId === undefined
      ? ''
      : `0x${f.canId
          .toString(16)
          .toUpperCase()
          .padStart(f.extended ? 8 : 3, '0')}${f.remote ? ' RTR' : ''}`;
  const busName = (f: BusFrameEntry) =>
    f.bus === 'can' ? m['network.frames.can']() : m['network.frames.rs485']();
  const lostReason = (reason: string): string => {
    switch (reason) {
      case 'driverOff':
        return m['network.frames.lost.driverOff']();
      case 'collision':
        return m['network.frames.lost.collision']();
      case 'swapped':
        return m['network.frames.lost.swapped']();
      case 'noGround':
        return m['network.frames.lost.noGround']();
      case 'noAck':
        return m['network.frames.lost.noAck']();
      case 'noTermination':
        return m['network.frames.lost.noTermination']();
      case 'bitrate':
        return m['network.frames.lost.bitrate']();
      default:
        return m['network.frames.lost.noListener']();
    }
  };
  const result = (f: BusFrameEntry) =>
    f.lost === null
      ? m['network.frames.delivered']({ count: f.receivers })
      : m['network.frames.lost']({ reason: lostReason(f.lost) });
</script>

<section class="network" aria-labelledby="network-heading" data-testid="network-panel">
  <div class="head">
    <h2 id="network-heading">{m['network.heading']()}</h2>
    <button type="button" onclick={() => output.clearRequests()} data-testid="network-clear">
      {m['serial.clear']()}
    </button>
    <button
      type="button"
      onclick={() => (output.networkOpen = false)}
      aria-label={m['network.close']()}
      data-tooltip={m['network.close']()}
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>
  {#if wifi}
    <p class="muted">{m['network.explain']()}</p>
    <!-- A scrollable log must be reachable by keyboard, so it takes focus. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="log" role="log" aria-live="polite" aria-labelledby="network-heading" tabindex="0">
      {#if output.requests.length === 0}
        <p class="muted">{m['network.empty']()}</p>
      {:else}
        <table>
          <thead>
            <tr>
              <th scope="col">{m['network.column.time']()}</th>
              <th scope="col">{m['network.column.board']()}</th>
              <th scope="col">{m['network.column.method']()}</th>
              <th scope="col">{m['network.column.path']()}</th>
              <th scope="col">{m['network.column.body']()}</th>
              <th scope="col">{m['network.column.status']()}</th>
            </tr>
          </thead>
          <tbody>
            {#each output.requests as request (request.id)}
              <tr data-testid="network-request">
                <td class="time">{time(request.time)}</td>
                <td>{nameOf(request.component)}</td>
                <td class="mono">{request.method}</td>
                <td class="mono">{request.path}</td>
                <td class="mono body">{request.body}</td>
                <td class="mono">{request.status}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>
  {/if}
  {#if !wifi || output.frames.length > 0}
    <h3 id="network-frames-heading">{m['network.frames.heading']()}</h3>
    <p class="muted">{m['network.frames.explain']()}</p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      class="log"
      role="log"
      aria-live="polite"
      aria-labelledby="network-frames-heading"
      tabindex="0"
      data-testid="network-frames"
    >
      {#if output.frames.length === 0}
        <p class="muted">{m['network.frames.empty']()}</p>
      {:else}
        <table>
          <thead>
            <tr>
              <th scope="col">{m['network.column.time']()}</th>
              <th scope="col">{m['network.frames.column.bus']()}</th>
              <th scope="col">{m['network.frames.column.from']()}</th>
              <th scope="col">{m['network.frames.column.id']()}</th>
              <th scope="col">{m['network.frames.column.data']()}</th>
              <th scope="col">{m['network.frames.column.result']()}</th>
            </tr>
          </thead>
          <tbody>
            {#each output.frames as frame (frame.id)}
              <tr data-testid="network-frame" class:lost={frame.lost !== null}>
                <td class="time">{time(frame.time)}</td>
                <td>{busName(frame)}</td>
                <td>{nameOf(frame.component)}</td>
                <td class="mono">{frameId(frame)}</td>
                <td class="mono body">{frame.bytes.map(hexByte).join(' ')}</td>
                <td>{result(frame)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>
  {/if}
  {#if radio}
    <RadioPanel {output} {components} {onsend} />
  {/if}
</section>

<style>
  .network {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .head {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  h2 {
    flex: 1;
    margin: 0;
    font-size: var(--font-size-lg);
  }

  h3 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  tr.lost td {
    color: var(--color-danger, var(--color-text-muted));
  }

  button {
    min-width: var(--size-target);
    font-size: var(--font-size-sm);
  }

  .log {
    max-height: 14rem;
    overflow: auto;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
    font-size: var(--font-size-sm);
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th,
  td {
    padding: var(--space-1) var(--space-2);
    text-align: start;
    vertical-align: top;
  }

  th {
    font-weight: 600;
    border-bottom: 1px solid var(--color-border);
  }

  .mono {
    font-family: var(--font-mono);
  }

  .body {
    overflow-wrap: anywhere;
  }

  .time,
  .muted {
    color: var(--color-text-muted);
  }

  .muted {
    margin: 0;
    font-size: var(--font-size-sm);
  }
</style>
