<!--
  The Flow chart of a Program (#189, ADR-0070), the Code panel's Flow chart
  tab. A lazy chunk: it brings the C-subset parser with it; a Python Program
  (#177) loads the Python one on first use.

  - One chart for `setup` and one for `loop` (or, in Python, one for the
    module, run once from the top), redrawn when the Program changes; a
    Program that doesn't compile shows its first error instead.
  - During a Run the block holding the running line is highlighted: a thick
    edge, a tinted fill and the word "Running", so colour is not the only cue.
    Each highlight stays for at least 150 ms. The fill fades in, unless motion
    is reduced (the global reduced-motion rule turns transitions off).
  - Every block is a button whose name is its text equivalent ("Line 6,
    decision: if (x > 3)"); choosing one selects its lines in the editor.
-->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { buildCFlow, type FlowChart, type LineRange } from '../../../sim/flowchart';
  import type { ProgramFile } from '../../../model/circuit';
  import type { ProgramLanguage } from '../../../model/definitions/types';
  import type { buildPythonFlow } from '../../../sim/flowchart/build-python';
  import { m } from '../../../paraglide/messages.js';
  import LoadingIndicator from '../../loading/LoadingIndicator.svelte';
  import { diagnosticLine } from '../diagnostic-text';
  import FlowBlocks from './FlowBlocks.svelte';
  import { HeldValue } from './held';
  import type { RunningLine } from './running';

  interface Props {
    /** The Program's files, the entry file first (ADR-0083). */
    files: readonly ProgramFile[];
    language: ProgramLanguage;
    /** The running line and the line in setup or loop that leads to it, during a Run. */
    running: RunningLine | null;
    /** A block was chosen: select these lines, in the Program file at `file`, in the editor. */
    onselect: (lines: LineRange, file: number) => void;
  }

  let { files, language, running, onselect }: Props = $props();

  let buildPython = $state.raw<typeof buildPythonFlow | null>(null);
  $effect(() => {
    if (language === 'python' && !buildPython)
      void import('../../../sim/flowchart/build-python').then((module) => {
        buildPython = module.buildPythonFlow;
      });
  });
  /** The chart, or null while the Python builder loads. */
  const result = $derived(
    language === 'python' ? (buildPython?.(files) ?? null) : buildCFlow(files),
  );
  /** Each top-level chart with its start and end words. */
  const parts = $derived.by((): { chart: FlowChart; heading: string; end: string }[] => {
    if (!result?.ok) return [];
    const flow = result.flow;
    return flow.language === 'python'
      ? [{ chart: flow.main, heading: m['code.flow.program'](), end: m['code.flow.programEnd']() }]
      : [
          { chart: flow.setup, heading: m['code.flow.setup'](), end: m['code.flow.setupEnd']() },
          { chart: flow.loop, heading: m['code.flow.loop'](), end: m['code.flow.loopEnd']() },
        ];
  });
  /** Calls opened by the learner, by `path/blockId/name`. */
  const opened = new SvelteSet<string>();

  let shown = $state<RunningLine | null>(null);
  const held = new HeldValue<string>('', (key) => {
    const [line, entryLine, file, entryFile] = key.split(':').map(Number) as [
      number,
      number,
      number,
      number,
    ];
    shown = key === '' ? null : { line, entryLine, file, entryFile };
  });
  $effect(() => {
    held.set(
      running && running.line > 0
        ? `${running.line}:${running.entryLine}:${running.file ?? 0}:${running.entryFile ?? 0}`
        : '',
    );
  });
  onDestroy(() => held.dispose());

  // A new Program has new blocks: what was opened no longer applies.
  $effect(() => {
    void result;
    untrack(() => opened.clear());
  });
</script>

<div class="flow" data-testid="flow-chart">
  {#if result === null}
    <LoadingIndicator title={m['code.flow.loading']()} compact />
  {:else if !result.ok}
    <p role="alert" class="error" data-testid="flow-chart-error">
      {m['code.flow.error']({ error: diagnosticLine(result.errors[0]!) })}
    </p>
  {:else}
    <p class="muted">{m['code.flow.intro']()}</p>
    {#each parts as part (part.chart.name)}
      <section
        class="chart"
        aria-labelledby="flow-{part.chart.name}"
        data-testid="flow-chart-{part.chart.name}"
      >
        <h3 id="flow-{part.chart.name}" class="terminal">{part.heading}</h3>
        <FlowBlocks
          flow={result.flow}
          chart={part.chart}
          path={[part.chart.name]}
          running={shown}
          top
          {opened}
          {onselect}
        />
        <p class="terminal end">{part.end}</p>
      </section>
    {/each}
  {/if}
</div>

<style>
  .flow {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .muted {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .error {
    margin: 0;
    font-size: var(--font-size-sm);
  }

  .chart {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
  }

  .terminal {
    margin: 0;
    padding: var(--space-1) var(--space-3);
    border: 2px solid var(--color-border-strong);
    border-radius: 999px;
    background: var(--color-surface-2);
    color: var(--color-text);
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  .end {
    font-weight: 400;
    font-family: inherit;
  }
</style>
