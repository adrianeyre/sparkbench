import type { FlowBlock, FlowChart, ProgramFlow } from './types';

/** Every block of a chart, parents before their branches (document order). */
export function* blocksOf(blocks: readonly FlowBlock[]): Generator<FlowBlock> {
  for (const block of blocks) {
    yield block;
    if (block.kind === 'decision') for (const b of block.branches) yield* blocksOf(b.blocks);
  }
}

/**
 * The one block of a chart that a running line belongs to, or null. When two
 * statements share a line (`a(); b();`, or a loop and its body on one line),
 * the first in document order is the one: the outer loop, or the first call.
 */
export function blockForLine(chart: FlowChart, line: number): FlowBlock | null {
  for (const block of blocksOf(chart.blocks)) if (block.line === line) return block;
  return null;
}

/** The chart whose function holds a line, or null (a global, a blank line). */
export function chartForLine(flow: ProgramFlow, line: number): FlowChart | null {
  for (const chart of flow.functions.values()) {
    if (line >= chart.lines.from && line <= chart.lines.to) return chart;
  }
  return null;
}

/** How deep calls may be opened inside each other; deeper ones stay closed. */
export const MAX_OPEN_DEPTH = 16;

/**
 * What a call to `name` opens to, given the functions already open around it
 * (outermost first): its chart; `recursive` when it is already open, so a
 * recursive Program never opens forever; or `tooDeep` past MAX_OPEN_DEPTH.
 */
export function callTarget(
  flow: ProgramFlow,
  name: string,
  open: readonly string[],
):
  | { readonly type: 'chart'; readonly chart: FlowChart }
  | { readonly type: 'recursive' }
  | { readonly type: 'tooDeep' }
  | null {
  const chart = flow.functions.get(name);
  if (!chart) return null;
  if (open.includes(name)) return { type: 'recursive' };
  if (open.length >= MAX_OPEN_DEPTH) return { type: 'tooDeep' };
  return { type: 'chart', chart };
}
