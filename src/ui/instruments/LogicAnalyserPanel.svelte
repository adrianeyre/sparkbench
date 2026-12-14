<!--
  The logic analyser Instrument (#249, ADR-0102): eight channels (D0–D7)
  with probes clipped to Nets like the oscilloscope's, logic levels over
  simulated time with zoom, pan and two cursors reading the time between
  them, and the bytes of UART, I2C, SPI, NEC IR and 1-Wire messages
  labelled over the trace and listed in a table. Everything works from the
  keyboard: the buttons and fields, and keys on the focused screen.
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import { LOGIC_CHANNELS, type LogicChannel } from '../../model/circuit';
  import type { DecodedByte } from './bus-decode';
  import { m } from '../../paraglide/messages.js';
  import { bench } from '../bench/benchState.svelte';
  import type { CircuitState } from '../circuit-state.svelte';
  import { formatSi } from '../simulation/format';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { hasRun } from '../simulation/run-machine';
  import type { LogicAnalyserState } from './logic-analyser.svelte';
  import {
    channelSteps,
    decodedBytes,
    decodedCsv,
    hex,
    levelsCsv,
    printable,
    THRESHOLDS,
    type ChannelByte,
    type LogicStep,
  } from './logic';
  import { connectionPointText } from './where';

  interface Props {
    logic: LogicAnalyserState;
    editor: CircuitState;
    run: RunController;
  }

  let { logic, editor, run }: Props = $props();

  const GUTTER = 34;
  const TOP = 18;
  const ROW = 30;
  const width = 640;
  const plot = width - GUTTER;
  const height = TOP + ROW * LOGIC_CHANNELS.length + 4;
  /** Rows of the decoded table shown at once (the CSV export has them all). */
  const TABLE_ROWS = 200;

  const channelName = (c: LogicChannel) => m['logic.channel']({ index: c.slice(1) });
  const seconds = (t: number) => formatSi(t, m.unit_second(), 4);
  const volts = (v: number) => formatSi(v, m.unit_volt(), 3);

  const protocolName = (d: Pick<DecodedByte, 'protocol'>): string => {
    switch (d.protocol) {
      case 'uart':
        return m['logic.protocol.uart']();
      case 'i2c':
        return m['logic.protocol.i2c']();
      case 'spi':
        return m['logic.protocol.spi']();
      case 'nec':
        return m['logic.protocol.nec']();
      case 'onewire':
        return m['logic.protocol.onewire']();
      case 'led':
        return m['logic.protocol.led']();
      case 'rs485':
        return m['logic.protocol.rs485']();
      case 'can':
        return m['logic.protocol.can']();
      case 'i2s':
        return m['logic.protocol.i2s']();
    }
  };

  const roleName = (d: Pick<DecodedByte, 'role' | 'read' | 'ack'>): string => {
    const name = (() => {
      switch (d.role) {
        case 'data':
          return m['logic.role.data']();
        case 'address':
          return d.read === undefined
            ? m['logic.role.address']()
            : m['logic.role.i2cAddress']({
                direction: d.read ? m['logic.read']() : m['logic.write'](),
              });
        case 'command':
          return m['logic.role.command']();
        case 'inverse':
          return m['logic.role.inverse']();
        case 'repeat':
          return m['logic.role.repeat']();
        case 'reset':
          return m['logic.role.reset']();
        case 'field':
          return m['logic.role.field']();
      }
    })();
    return d.ack === false ? m['logic.notAcknowledged']({ what: name }) : name;
  };

  /** The label over a byte on the screen: its value, or the marker's name. */
  const byteLabel = (d: DecodedByte): string => {
    // #270: a CAN field or I2S sample carries its own label.
    if (d.text !== undefined) return d.text;
    if (d.value === null) return roleName(d);
    const char = d.protocol === 'uart' ? printable(d.value) : null;
    const value = d.role === 'address' && d.read !== undefined ? roleName(d) : null;
    return value
      ? `${hex(d.value)} ${value}`
      : char !== null
        ? `${hex(d.value)} '${char}'`
        : hex(d.value);
  };

  const runActive = $derived(hasRun(run.state));
  const nets = $derived.by(() => {
    void editor.circuit;
    return logic.nets();
  });
  const probed = $derived(LOGIC_CHANNELS.filter((c) => nets[c] !== null));

  const view = $derived.by(() => {
    void logic.revision;
    void logic.follow;
    void logic.view;
    return logic.current();
  });

  const steps = $derived.by(() => {
    void logic.revision;
    const v = view;
    return Object.fromEntries(
      LOGIC_CHANNELS.map((c) => [
        c,
        nets[c] === null
          ? null
          : channelSteps(
              logic.capture,
              c,
              nets[c],
              logic.busTraces,
              logic.settings.threshold,
              v.start,
              v.start + v.span,
            ),
      ]),
    ) as Record<LogicChannel, LogicStep[] | null>;
  });

  const bytes = $derived.by((): ChannelByte[] => {
    void logic.revision;
    return decodedBytes(nets, logic.busTraces);
  });
  const shownBytes = $derived(
    bytes.filter((d) => d.end >= view.start && d.time <= view.start + view.span),
  );

  const x = (t: number) => GUTTER + ((t - view.start) / view.span) * plot;
  const rowTop = (i: number) => TOP + i * ROW;

  function tracePath(list: readonly LogicStep[], i: number): string {
    const y = (level: 0 | 1 | null) =>
      rowTop(i) + (level === 1 ? 6 : level === 0 ? ROW - 6 : ROW / 2);
    let d = '';
    let last: 0 | 1 | null = null;
    list.forEach((s, k) => {
      const sx = Math.max(GUTTER, Math.min(width, x(s.time))).toFixed(1);
      d += k === 0 ? `M${sx} ${y(s.level)}` : `L${sx} ${y(last)}L${sx} ${y(s.level)}`;
      last = s.level;
    });
    if (list.length > 0) d += `L${width} ${y(last)}`;
    return d;
  }

  const placing = $derived.by((): LogicChannel | null => {
    const probe = bench.status?.probe?.probe;
    return probe && (LOGIC_CHANNELS as readonly string[]).includes(probe)
      ? (probe as LogicChannel)
      : null;
  });

  function where(channel: LogicChannel): string | null {
    void editor.circuit;
    const at = logic.probe(channel);
    return at ? connectionPointText(at, editor.circuit) : null;
  }

  function place(channel: LogicChannel, event: MouseEvent) {
    // A click from Enter or Space has no pointer position (detail 0): place with the keyboard.
    bench.controller?.beginProbePlacement(channel, event.detail === 0 ? 'keyboard' : 'pointer');
  }

  const delta = $derived(
    logic.cursorA !== null && logic.cursorB !== null ? logic.cursorB - logic.cursorA : null,
  );

  const screenLabel = $derived(
    m['logic.screen']({
      channels:
        probed.length > 0 ? probed.map(channelName).join(', ') : m['logic.screenNoChannels'](),
      from: seconds(view.start),
      to: seconds(view.start + view.span),
      bytes: shownBytes.length,
    }),
  );

  /** Moves a cursor by a share of the view, starting from the middle when it isn't set. */
  function nudge(which: 'a' | 'b', share: number) {
    const now = which === 'a' ? logic.cursorA : logic.cursorB;
    logic.setCursor(which, (now ?? view.start + view.span / 2) + share * view.span);
  }

  function onKey(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = 0.01;
    switch (event.key) {
      case 'ArrowLeft':
        logic.pan(-0.1);
        break;
      case 'ArrowRight':
        logic.pan(0.1);
        break;
      case '+':
      case '=':
        logic.zoom(1);
        break;
      case '-':
      case '_':
        logic.zoom(-1);
        break;
      case 'Home':
        logic.showAll();
        break;
      case 'End':
        logic.setFollow(true);
        break;
      case '[':
        nudge('a', -step);
        break;
      case ']':
        nudge('a', step);
        break;
      case ',':
        nudge('b', -step);
        break;
      case '.':
        nudge('b', step);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function onScreenClick(event: MouseEvent) {
    const svg = event.currentTarget as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * width;
    if (px < GUTTER) return;
    const time = view.start + ((px - GUTTER) / plot) * view.span;
    logic.setCursor(event.shiftKey ? 'b' : 'a', time);
  }

  function cursorInput(which: 'a' | 'b', value: string) {
    const ms = Number(value);
    logic.setCursor(which, value.trim() === '' || !Number.isFinite(ms) ? null : ms / 1000);
  }

  function download(text: string, name: string) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportLevels() {
    const range = logic.range();
    const all = Object.fromEntries(
      LOGIC_CHANNELS.map((c) => [
        c,
        nets[c] === null || range === null
          ? null
          : channelSteps(
              logic.capture,
              c,
              nets[c],
              logic.busTraces,
              logic.settings.threshold,
              range.start,
              range.end,
            ),
      ]),
    ) as Record<LogicChannel, LogicStep[] | null>;
    download(
      levelsCsv(all, { time: m['logic.csv.time'](), channel: channelName }),
      'logic-levels.csv',
    );
  }

  function exportDecoded() {
    download(
      decodedCsv(bytes, {
        columns: [
          m['logic.csv.time'](),
          m['logic.csv.end'](),
          m['logic.decoded.channel'](),
          m['logic.decoded.protocol'](),
          m['logic.decoded.kind'](),
          m['logic.decoded.value'](),
          m['logic.csv.decimal'](),
          m['logic.decoded.char'](),
        ],
        channel: channelName,
        protocol: protocolName,
        role: roleName,
      }),
      'logic-decoded.csv',
    );
  }

  const cursorValue = (t: number | null) =>
    t === null ? '' : String(Number((t * 1000).toPrecision(9)));
</script>

<section class="logic" aria-labelledby="logic-heading" data-testid="logic-analyser">
  <h2 id="logic-heading">{m['logic.heading']()}</h2>

  <div class="row" role="group" aria-label={m['logic.viewControls']()}>
    <button type="button" data-testid="logic-zoom-in" onclick={() => logic.zoom(1)}>
      {m['logic.zoomIn']()}
    </button>
    <button type="button" data-testid="logic-zoom-out" onclick={() => logic.zoom(-1)}>
      {m['logic.zoomOut']()}
    </button>
    <button type="button" data-testid="logic-pan-left" onclick={() => logic.pan(-0.5)}>
      {m['logic.panLeft']()}
    </button>
    <button type="button" data-testid="logic-pan-right" onclick={() => logic.pan(0.5)}>
      {m['logic.panRight']()}
    </button>
    <button type="button" data-testid="logic-show-all" onclick={() => logic.showAll()}>
      {m['logic.showAll']()}
    </button>
    <button
      type="button"
      data-testid="logic-follow"
      aria-pressed={logic.follow}
      onclick={() => logic.setFollow(!logic.follow)}
    >
      {m['logic.follow']()}
    </button>
  </div>

  <figure class="screen-wrap">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
    <svg
      class="screen"
      viewBox="0 0 {width} {height}"
      role="application"
      tabindex="0"
      aria-label={screenLabel}
      aria-describedby="logic-keys"
      data-testid="logic-screen"
      data-view-start={view.start}
      data-view-span={view.span}
      onkeydown={onKey}
      onclick={onScreenClick}
    >
      <rect class="bg" {width} {height} />
      {#each Array.from({ length: 9 }, (_, i) => i + 1) as i (i)}
        <line
          class="grid"
          x1={GUTTER + (i * plot) / 10}
          x2={GUTTER + (i * plot) / 10}
          y1={TOP}
          y2={height}
        />
      {/each}
      {#each LOGIC_CHANNELS as channel, i (channel)}
        <line class="grid" x1="0" x2={width} y1={rowTop(i) + ROW} y2={rowTop(i) + ROW} />
        <text class="channel-label" x="4" y={rowTop(i) + ROW / 2 + 4}>{channelName(channel)}</text>
        {#if steps[channel]}
          <path
            class="trace"
            d={tracePath(steps[channel]!, i)}
            data-testid="logic-trace-{channel}"
          />
        {/if}
      {/each}
      {#each shownBytes as d, k (k)}
        {@const i = LOGIC_CHANNELS.indexOf(d.channel)}
        {@const x0 = Math.max(GUTTER, x(d.time))}
        {@const x1 = Math.min(width, x(d.end))}
        {#if x1 - x0 >= 3}
          <g class="byte" data-testid="logic-byte">
            <rect x={x0} y={rowTop(i) + 8} width={x1 - x0} height={ROW - 16} rx="3" />
            {#if x1 - x0 >= byteLabel(d).length * 6 + 4}
              <text x={(x0 + x1) / 2} y={rowTop(i) + ROW / 2 + 4} text-anchor="middle">
                {byteLabel(d)}
              </text>
            {/if}
          </g>
        {/if}
      {/each}
      {#each [['a', logic.cursorA], ['b', logic.cursorB]] as const as [name, time] (name)}
        {#if time !== null && x(time) >= GUTTER && x(time) <= width}
          <line class="cursor {name}" x1={x(time)} x2={x(time)} y1={TOP - 4} y2={height} />
          <text class="cursor-label" x={x(time) + 3} y={TOP - 6}>
            {name === 'a' ? m['logic.cursorAShort']() : m['logic.cursorBShort']()}
          </text>
        {/if}
      {/each}
    </svg>
    <figcaption class="axis">
      <span data-testid="logic-axis-from">{m['logic.from']({ time: seconds(view.start) })}</span>
      <span>{m['logic.span']({ span: seconds(view.span / 10) })}</span>
      <span data-testid="logic-axis-to">
        {m['logic.to']({ time: seconds(view.start + view.span) })}
      </span>
    </figcaption>
  </figure>
  <p class="hint" id="logic-keys">{m['logic.keys']()}</p>
  {#if !runActive && logic.range() === null}
    <p class="status" data-testid="logic-status">{m['logic.needsRun']()}</p>
  {/if}

  <fieldset>
    <legend>{m['logic.cursors']()}</legend>
    <div class="row">
      <label>
        {m['logic.cursorA']()}
        <input
          type="number"
          step="any"
          data-testid="logic-cursor-a"
          value={cursorValue(logic.cursorA)}
          onchange={(e) => cursorInput('a', e.currentTarget.value)}
        />
      </label>
      <label>
        {m['logic.cursorB']()}
        <input
          type="number"
          step="any"
          data-testid="logic-cursor-b"
          value={cursorValue(logic.cursorB)}
          onchange={(e) => cursorInput('b', e.currentTarget.value)}
        />
      </label>
    </div>
    <p class="readout" data-testid="logic-delta" aria-live="polite">
      {delta === null
        ? m['logic.deltaUnset']()
        : delta === 0
          ? m['logic.delta']({ delta: seconds(0) })
          : m['logic.deltaFrequency']({
              delta: seconds(delta),
              frequency: formatSi(1 / Math.abs(delta), m.unit_hertz(), 4),
            })}
    </p>
    <p class="hint">{m['logic.cursorsHint']()}</p>
  </fieldset>

  <fieldset>
    <legend>{m['logic.probes']()}</legend>
    <ul class="probes">
      {#each LOGIC_CHANNELS as channel (channel)}
        {@const at = where(channel)}
        <li data-testid="logic-{channel}">
          <span class="at" data-testid="logic-probe-{channel}">
            {at
              ? m['logic.probeAt']({ channel: channelName(channel), where: at })
              : m['logic.probeUnplaced']({ channel: channelName(channel) })}
          </span>
          <button
            type="button"
            data-testid="logic-place-{channel}"
            aria-pressed={placing === channel}
            aria-label={m['logic.placeProbe']({ channel: channelName(channel) })}
            onclick={(e) => place(channel, e)}
          >
            {m['logic.place']()}
          </button>
          {#if at}
            <button
              type="button"
              data-testid="logic-remove-{channel}"
              aria-label={m['logic.removeProbe']({ channel: channelName(channel) })}
              onclick={() => logic.setProbe(channel, null)}
            >
              {m['logic.remove']()}
            </button>
          {/if}
        </li>
      {/each}
    </ul>
    {#if placing}
      <p class="hint" role="status">{m['logic.placing']({ channel: channelName(placing) })}</p>
    {/if}
    <label>
      {m['logic.threshold']()}
      <Dropdown
        data-testid="logic-threshold"
        value={String(logic.settings.threshold)}
        options={THRESHOLDS.map((t) => ({ value: String(t), label: volts(t) }))}
        onchange={(value) => logic.update({ threshold: Number(value) })}
      />
    </label>
  </fieldset>

  <div class="row">
    <button type="button" data-testid="logic-export-levels" onclick={exportLevels}>
      {m['logic.exportLevels']()}
    </button>
    <button type="button" data-testid="logic-export-decoded" onclick={exportDecoded}>
      {m['logic.exportDecoded']()}
    </button>
  </div>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="table-wrap" tabindex="0" role="region" aria-label={m['logic.decoded.caption']()}>
    <table data-testid="logic-decoded">
      <caption>{m['logic.decoded.caption']()}</caption>
      <thead>
        <tr>
          <th scope="col">{m['logic.decoded.time']()}</th>
          <th scope="col">{m['logic.decoded.channel']()}</th>
          <th scope="col">{m['logic.decoded.protocol']()}</th>
          <th scope="col">{m['logic.decoded.kind']()}</th>
          <th scope="col">{m['logic.decoded.value']()}</th>
          <th scope="col">{m['logic.decoded.char']()}</th>
        </tr>
      </thead>
      <tbody>
        {#each bytes.slice(-TABLE_ROWS) as d, k (k)}
          <tr>
            <td>{seconds(d.time)}</td>
            <td>{channelName(d.channel)}</td>
            <td>{protocolName(d)}</td>
            <td>{roleName(d)}</td>
            <td class="mono">{d.value === null ? '' : hex(d.value)}</td>
            <td class="mono">{d.value === null ? '' : (printable(d.value) ?? '')}</td>
          </tr>
        {:else}
          <tr>
            <td colspan="6">{m['logic.decoded.none']()}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if bytes.length > TABLE_ROWS}
    <p class="hint">{m['logic.decoded.more']({ shown: TABLE_ROWS, total: bytes.length })}</p>
  {/if}
  <p class="hint">{m['logic.hint']()}</p>
</section>

<style>
  .logic {
    display: grid;
    gap: var(--space-2);
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  figure {
    margin: 0;
  }

  .screen {
    display: block;
    width: 100%;
    height: auto;
    border-radius: var(--radius-md);
    cursor: crosshair;
  }

  .screen:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  .bg {
    fill: var(--color-scope-bg);
  }

  .grid {
    stroke: var(--color-scope-grid);
    stroke-width: 1;
  }

  .trace {
    fill: none;
    stroke: var(--color-logic-trace);
    stroke-width: 2;
    stroke-linejoin: miter;
  }

  .channel-label {
    fill: var(--color-logic-label);
    font: 700 12px var(--font-mono);
  }

  .byte rect {
    fill: var(--color-logic-byte);
    stroke: var(--color-logic-byte-edge);
    stroke-width: 1;
  }

  .byte text {
    fill: var(--color-logic-byte-text);
    font: 600 10px var(--font-mono);
  }

  /* Cursor A solid, cursor B dashed: line style as well as the letter tells them apart. */
  .cursor {
    stroke: var(--color-logic-cursor);
    stroke-width: 2;
  }

  .cursor.b {
    stroke-dasharray: 5 3;
  }

  .cursor-label {
    fill: var(--color-logic-cursor);
    font: 700 11px var(--font-mono);
  }

  .axis {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-1);
    color: var(--color-text-muted);
    font-family: var(--font-mono);
  }

  fieldset {
    display: grid;
    gap: var(--space-1);
    margin: 0;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  legend {
    font-weight: 600;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--space-1) var(--space-2);
  }

  label {
    display: grid;
    gap: 2px;
  }

  input[type='number'] {
    width: 8rem;
  }

  button {
    min-width: var(--size-target);
  }

  .probes {
    display: grid;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .probes li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
  }

  .at {
    flex: 1 1 12rem;
  }

  .readout,
  .status {
    margin: 0;
  }

  .table-wrap {
    max-height: 16rem;
    overflow: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  caption {
    font-weight: 600;
    text-align: start;
  }

  th,
  td {
    padding: 2px var(--space-1);
    border-bottom: 1px solid var(--color-border);
    text-align: start;
  }

  .mono {
    font-family: var(--font-mono);
  }

  .hint {
    margin: 0;
    color: var(--color-text-muted);
  }
</style>
