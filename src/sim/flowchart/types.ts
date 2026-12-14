/**
 * The Flow chart of a Program (#189, ADR-0070): its decisions and actions as
 * plain data, drawn by the UI. The model doesn't depend on the language: the
 * C subset builds it from its syntax tree (`c.ts`), and the Python subset from
 * its own (`build-python.ts`).
 */

/** Lines of the Program, 1-based and inclusive. */
export interface LineRange {
  readonly from: number;
  readonly to: number;
}

/** What every block has. */
interface BlockBase {
  /** Unique within the ProgramFlow, e.g. `loop:3`. */
  readonly id: string;
  /**
   * The line a Run reports while this block's statement runs (the
   * interpreter's statement marker): the statement's first line.
   */
  readonly line: number;
  /** Every line the block covers, bodies included: what clicking it selects. */
  readonly lines: LineRange;
  /** The statement's code, on one line and shortened if long. */
  readonly text: string;
  /** The Program's own functions this block calls, in order, each once. */
  readonly calls: readonly string[];
}

/** A statement: a box. */
export interface ActionBlock extends BlockBase {
  readonly kind: 'action';
}

/** `break`, `continue` or `return`: a box that leaves the normal flow. */
export interface JumpBlock extends BlockBase {
  readonly kind: 'jump';
  readonly construct: 'break' | 'continue' | 'return';
}

export type DecisionConstruct = 'if' | 'while' | 'doWhile' | 'for' | 'switch';

/** `yes` and `no` for if and loops; `case` (with its values) and `default` for switch. */
export type BranchLabel = 'yes' | 'no' | 'case' | 'default';

export interface FlowBranch {
  readonly label: BranchLabel;
  /** A `case` branch's values as written, e.g. `1` or `'a'`; several when cases share a branch. */
  readonly values?: readonly string[];
  readonly blocks: readonly FlowBlock[];
}

/** if, a loop or switch: a diamond with labelled branches. */
export interface DecisionBlock extends BlockBase {
  readonly kind: 'decision';
  readonly construct: DecisionConstruct;
  /** True for a loop: its `yes` branch goes back to the test. */
  readonly loop: boolean;
  readonly branches: readonly FlowBranch[];
}

export type FlowBlock = ActionBlock | JumpBlock | DecisionBlock;

/** One function's chart. */
export interface FlowChart {
  readonly name: string;
  /** The function's heading as written, e.g. `void blink(int times)`. */
  readonly heading: string;
  readonly lines: LineRange;
  readonly blocks: readonly FlowBlock[];
  /**
   * The Program file its lines are in, by its place in the Program (ADR-0083):
   * absent for the entry file (0).
   */
  readonly file?: number;
}

interface FlowBase {
  /**
   * Every function with a body by name (for C, `setup` and `loop` included). A
   * Python function in another file of the Program is under its module's
   * name, e.g. `mylib.blink` (ADR-0083).
   */
  readonly functions: ReadonlyMap<string, FlowChart>;
}

/** A C Program: the chart for `setup` and the chart for `loop`. */
export interface CProgramFlow extends FlowBase {
  readonly language: 'c';
  readonly setup: FlowChart;
  readonly loop: FlowChart;
}

/**
 * A Python Program (#177): one chart for the module, run once from the top
 * (its `def`s are left out of it, and are in `functions`).
 */
export interface PythonProgramFlow extends FlowBase {
  readonly language: 'python';
  readonly main: FlowChart;
}

export type ProgramFlow = CProgramFlow | PythonProgramFlow;
