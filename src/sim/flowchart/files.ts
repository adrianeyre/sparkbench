import { fileIndexOf, lineInFile, type SourceFile } from '../mcu/files';
import type { FlowBlock, FlowChart, LineRange } from './types';

/**
 * Flow charts of a Program of several files (ADR-0083). The builders work in
 * Program lines (`../mcu/files.ts`); `placeChart` turns a chart's lines back
 * into lines of the file it is in, and records that file.
 */

/** The text of a Program line, from the file it is in. */
export function sourceLines(files: readonly SourceFile[]): (line: number) => string {
  const split = files.map((f) => f.text.split('\n'));
  return (line) => split[fileIndexOf(line)]?.[lineInFile(line) - 1] ?? '';
}

const range = (r: LineRange): LineRange => ({ from: lineInFile(r.from), to: lineInFile(r.to) });

function placeBlock(block: FlowBlock): FlowBlock {
  const placed = { ...block, line: lineInFile(block.line), lines: range(block.lines) };
  if (placed.kind !== 'decision') return placed;
  return {
    ...placed,
    branches: placed.branches.map((b) => ({ ...b, blocks: b.blocks.map(placeBlock) })),
  };
}

/** A chart built in Program lines, in the lines of its own file. */
export function placeChart(chart: FlowChart): FlowChart {
  const file = fileIndexOf(chart.lines.from);
  if (file === 0) return chart;
  return { ...chart, file, lines: range(chart.lines), blocks: chart.blocks.map(placeBlock) };
}
