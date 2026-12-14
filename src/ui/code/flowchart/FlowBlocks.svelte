<!--
  One function's blocks in the Flow chart (#189): statements as boxes,
  decisions with a diamond and their labelled branches, and calls to the
  Program's own functions that open to that function's chart in place. A
  function already open around a call isn't opened again, so recursion ends.
-->
<script lang="ts">
  import type { SvelteSet } from 'svelte/reactivity';
  import {
    blockForLine,
    callTarget,
    type DecisionBlock,
    type FlowBlock,
    type FlowBranch,
    type FlowChart,
    type LineRange,
    type ProgramFlow,
  } from '../../../sim/flowchart';
  import type { RunningLine } from './running';
  import { m } from '../../../paraglide/messages.js';
  import FlowBlocks from './FlowBlocks.svelte';

  interface Props {
    flow: ProgramFlow;
    chart: FlowChart;
    /** Functions open around this chart, outermost first; the last is this chart's. */
    path: readonly string[];
    running: RunningLine | null;
    /** setup or loop (or a Python module): a call running inside a closed function highlights the call. */
    top: boolean;
    opened: SvelteSet<string>;
    /** A block was chosen: its lines, in the Program file at `file` (ADR-0083). */
    onselect: (lines: LineRange, file: number) => void;
  }

  let { flow, chart, path, running, top, opened, onselect }: Props = $props();

  /** The Program file this chart is in (ADR-0083): 0, the entry file, unless it says. */
  const file = $derived(chart.file ?? 0);
  const within = (line: number, inFile: number | undefined) =>
    (inFile ?? 0) === file && line >= chart.lines.from && line <= chart.lines.to;

  /** The block holding the running line in this chart, if any. */
  const highlighted = $derived.by(() => {
    if (!running) return null;
    // A Python module's chart spans its `def`s' lines too, without their blocks: then the entry line.
    const own = within(running.line, running.file) ? blockForLine(chart, running.line) : null;
    if (own) return own.id;
    if (top && within(running.entryLine, running.entryFile))
      return blockForLine(chart, running.entryLine)?.id ?? null;
    return null;
  });

  const prefix = $derived(`flow-${path.join('-')}`);

  function blockLabel(block: FlowBlock): string {
    const text = block.text;
    const line = block.line;
    const base =
      block.kind === 'decision'
        ? block.loop
          ? m['code.flow.block.loop']({ line, text })
          : m['code.flow.block.decision']({ line, text })
        : m['code.flow.block.action']({ line, text });
    return block.id === highlighted ? m['code.flow.block.running']({ block: base }) : base;
  }

  function branchLabel(block: DecisionBlock, branch: FlowBranch): string {
    switch (branch.label) {
      case 'yes':
        return block.loop ? m['code.flow.branch.repeat']() : m['code.flow.branch.yes']();
      case 'no':
        return block.loop ? m['code.flow.branch.done']() : m['code.flow.branch.no']();
      case 'case':
        return m['code.flow.branch.case']({ values: (branch.values ?? []).join(', ') });
      case 'default':
        return m['code.flow.branch.default']();
    }
  }

  function toggle(key: string) {
    if (opened.has(key)) opened.delete(key);
    else opened.add(key);
  }
</script>

{#snippet list(blocks: readonly FlowBlock[])}
  <ol class="blocks">
    {#each blocks as block (block.id)}
      {@const isRunning = block.id === highlighted}
      <li class="item">
        <button
          type="button"
          class="block {block.kind}"
          class:call={block.calls.length > 0}
          class:running={isRunning}
          aria-label={blockLabel(block)}
          aria-current={isRunning ? 'step' : undefined}
          data-testid="flow-block"
          data-line={block.line}
          data-running={isRunning ? '' : undefined}
          onclick={() => onselect(block.lines, file)}
        >
          {#if block.kind === 'decision'}
            <svg class="diamond" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 1 15 8 8 15 1 8Z" />
            </svg>
          {/if}
          <code>{block.text}</code>
          {#if isRunning}
            <span class="badge" aria-hidden="true">{m['code.flow.running']()}</span>
          {/if}
        </button>
        {#each block.calls as name (name)}
          {@const key = `${path.join('/')}/${block.id}/${name}`}
          {@const target = callTarget(flow, name, path)}
          {#if target?.type === 'chart'}
            <button
              type="button"
              class="open"
              aria-expanded={opened.has(key)}
              data-testid="flow-open"
              onclick={() => toggle(key)}
            >
              {opened.has(key) ? m['code.flow.close']({ name }) : m['code.flow.open']({ name })}
            </button>
            {#if opened.has(key)}
              <section class="inner" aria-label={m['code.flow.inside']({ name })}>
                <p class="terminal">{target.chart.heading}</p>
                <FlowBlocks
                  {flow}
                  chart={target.chart}
                  path={[...path, name]}
                  {running}
                  top={false}
                  {opened}
                  {onselect}
                />
                <p class="terminal end">{m['code.flow.functionEnd']()}</p>
              </section>
            {/if}
          {:else if target?.type === 'recursive'}
            <p class="note">{m['code.flow.recursive']({ name })}</p>
          {:else if target?.type === 'tooDeep'}
            <p class="note">{m['code.flow.tooDeep']({ name })}</p>
          {/if}
        {/each}
        {#if block.kind === 'decision'}
          <div class="branches">
            {#each block.branches as branch, i (i)}
              {@const id = `${prefix}-${block.id.replace(':', '-')}-${i}`}
              <div class="branch" role="group" aria-labelledby={id}>
                <span class="branch-label" {id}>{branchLabel(block, branch)}</span>
                {#if branch.blocks.length > 0}
                  {@render list(branch.blocks)}
                {:else}
                  <p class="note">
                    {block.loop ? m['code.flow.goOn']() : m['code.flow.nothing']()}
                  </p>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
      </li>
    {/each}
  </ol>
{/snippet}

{#if chart.blocks.length > 0}
  {@render list(chart.blocks)}
{:else}
  <p class="note">{m['code.flow.nothing']()}</p>
{/if}

<style>
  .blocks {
    margin: 0 0 0 var(--space-3);
    padding: 0 0 0 var(--space-2);
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    /* The line the flow follows, top to bottom. */
    border-left: 2px solid var(--color-border-strong);
  }

  .item {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-1);
  }

  .block {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    max-width: 100%;
    min-height: var(--size-target);
    padding: var(--space-1) var(--space-2);
    border: 2px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    text-align: left;
    font-size: var(--font-size-sm);
    box-shadow: none;
    transition: background-color 120ms ease-out;
  }

  .block code {
    font-family: var(--font-mono);
    overflow-wrap: anywhere;
    white-space: normal;
  }

  /* A call to the Program's own function: a box with double sides. */
  .block.call {
    border-left-width: 6px;
    border-right-width: 6px;
    border-left-style: double;
    border-right-style: double;
  }

  .block.jump {
    border-style: dashed;
  }

  .block.decision {
    font-weight: 600;
  }

  .diamond {
    width: 1rem;
    height: 1rem;
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }

  .block.running {
    border-width: 4px;
    border-color: var(--color-accent);
    background: var(--color-accent-soft);
    color: var(--color-text);
  }

  .badge {
    padding: 0 var(--space-1);
    border-radius: var(--radius-sm);
    background: var(--color-accent);
    color: var(--color-accent-text);
    font-size: var(--font-size-xs);
    font-weight: 600;
  }

  .open {
    font-size: var(--font-size-sm);
  }

  .branches {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    max-width: 100%;
  }

  .branch {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-1);
    min-width: 0;
    max-width: 100%;
    padding: var(--space-1) var(--space-2);
    border: 1px dashed var(--color-border-strong);
    border-radius: var(--radius-md);
  }

  .branch-label {
    font-size: var(--font-size-sm);
    font-weight: 600;
    color: var(--color-text);
  }

  .note {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .inner {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
    max-width: 100%;
    padding: var(--space-2);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
  }

  .terminal {
    margin: 0;
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--color-border-strong);
    border-radius: 999px;
    background: var(--color-surface);
    color: var(--color-text);
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  .end {
    font-family: inherit;
    font-weight: 400;
  }
</style>
