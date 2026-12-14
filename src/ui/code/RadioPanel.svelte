<!--
  The Radio link's part of the Network monitor (#223, #247, ADR-0084): every
  message over the radio air during the Run, newest last, with its simulated
  time, the module that sent it, the modules that got it and its bytes; a
  lost message says why. Below it, the pretend phone's terminal: text from an
  HC-05, HC-06 or HM-10 with "Pretend phone" on, or from a SIM800L (#285,
  #286), shows here, and text typed here goes to it.
  Like the Serial monitor it belongs to the Run (a new Run and Reset clear it).
-->
<script lang="ts">
  import type { Component } from '../../model/circuit';
  import { PHONE_MODULE_IDS } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import { PHONE } from '../../sim/radio';
  import { componentName } from '../labels';
  import type { RunOutput } from '../simulation/run-output.svelte';
  import { radioBytes, radioLossText, radioPhoneLines } from './radio-text';

  interface Props {
    output: RunOutput;
    components: readonly Component[];
    /** Sends text from the pretend phone to an HC-05 (false when there is no Run). */
    onsend?: (componentId: string, text: string) => boolean;
  }

  let { output, components, onsend }: Props = $props();

  const nameOf = (id: string) => {
    if (id === PHONE) return m['radio.phone']();
    const component = components.find((c) => c.id === id);
    return component ? (component.label ?? componentName(component.definitionId)) : id;
  };
  const time = (seconds: number) => m['serial.time']({ seconds: seconds.toFixed(3) });

  /** The modules the phone talks to: Bluetooth ones with the pretend phone on, and GSM modems. */
  const phones = $derived(
    components.filter(
      (c) =>
        PHONE_MODULE_IDS.includes(c.definitionId) &&
        (c.definitionId === 'sim800l-gsm' || c.settings.phone === true),
    ),
  );
  let target = $state('');
  const chosen = $derived(phones.some((p) => p.id === target) ? target : (phones[0]?.id ?? ''));
  let input = $state('');
  let notice = $state(false);
  const lines = $derived(radioPhoneLines(output.radio));

  function send(event: SubmitEvent) {
    event.preventDefault();
    if (!onsend || chosen === '' || input === '') return;
    notice = !onsend(chosen, input);
    if (!notice) input = '';
  }
</script>

<section class="radio" aria-labelledby="radio-heading" data-testid="radio-panel">
  <h3 id="radio-heading">{m['radio.heading']()}</h3>
  <p class="muted">{m['radio.explain']()}</p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="log" role="log" aria-live="polite" aria-labelledby="radio-heading" tabindex="0">
    {#if output.radio.length === 0}
      <p class="muted">{m['radio.empty']()}</p>
    {:else}
      <table>
        <thead>
          <tr>
            <th scope="col">{m['network.column.time']()}</th>
            <th scope="col">{m['radio.column.from']()}</th>
            <th scope="col">{m['radio.column.to']()}</th>
            <th scope="col">{m['radio.column.bytes']()}</th>
          </tr>
        </thead>
        <tbody>
          {#each output.radio as message (message.id)}
            <tr data-testid="radio-message" class:lost={message.lost !== undefined}>
              <td class="time">{time(message.time)}</td>
              <td>{nameOf(message.from)}</td>
              <td>
                {#if message.lost !== undefined}
                  {radioLossText(message.lost)}
                {:else}
                  {message.to.map(nameOf).join(', ')}
                {/if}
              </td>
              <td class="mono bytes">{radioBytes(message.bytes)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>

  {#if phones.length > 0}
    <h3 id="phone-heading">{m['radio.phone.heading']()}</h3>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      class="log phone"
      role="log"
      aria-live="polite"
      aria-labelledby="phone-heading"
      tabindex="0"
      data-testid="phone-log"
    >
      {#if lines.length === 0}
        <p class="muted">{m['radio.phone.empty']()}</p>
      {:else}
        {#each lines as line (line.id)}
          <p class="mono" class:mine={line.fromPhone}>
            <span class="muted">{line.fromPhone ? '>' : '<'}</span>
            {line.text}
          </p>
        {/each}
      {/if}
    </div>
    <form class="send" onsubmit={send} data-testid="phone-send">
      {#if phones.length > 1}
        <label class="field">
          <span>{m['radio.phone.to']()}</span>
          <select bind:value={target}>
            {#each phones as phone (phone.id)}
              <option value={phone.id}>{nameOf(phone.id)}</option>
            {/each}
          </select>
        </label>
      {/if}
      <label class="field grow">
        <span>{m['radio.phone.label']()}</span>
        <input
          type="text"
          bind:value={input}
          autocomplete="off"
          spellcheck="false"
          data-testid="phone-input"
        />
      </label>
      <button type="submit" data-testid="phone-send-button">{m['serial.send.button']()}</button>
    </form>
    {#if notice}
      <p class="muted" role="status">{m['serial.send.noRun']()}</p>
    {/if}
  {/if}
</section>

<style>
  .radio {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  h3 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  .log {
    max-height: 12rem;
    overflow: auto;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
    font-size: var(--font-size-sm);
  }

  .phone p {
    margin: 0;
  }

  .mine {
    font-weight: 600;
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

  .lost td {
    color: var(--color-text-muted);
  }

  .mono {
    font-family: var(--font-mono);
  }

  .bytes {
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

  .send {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--space-2);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
  }

  .grow {
    flex: 1;
    min-width: 8rem;
  }

  button {
    min-width: var(--size-target);
    font-size: var(--font-size-sm);
  }
</style>
