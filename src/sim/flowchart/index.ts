/**
 * The Flow chart of a Program (#189, ADR-0070). The language-neutral model is
 * in `types.ts`; `c.ts` builds it for the C subset. `build-python.ts` builds it for
 * the Python subset and is imported on its own (`./flowchart/build-python`), so the
 * Python parser stays out of a C Program's Flow chart.
 */
export * from './types';
export { buildCFlow, type FlowResult } from './c';
export { MAX_BLOCK_TEXT } from './text';
export { blockForLine, blocksOf, callTarget, chartForLine, MAX_OPEN_DEPTH } from './query';
