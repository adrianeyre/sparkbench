import type { BoardIoPin, BoardProfile } from '../../../model';

/** A line the subset accepts that a real board's tools would reject (#190). */
export interface PortabilityNote {
  /** 1-based line of the Program. */
  readonly line: number;
  readonly kind: 'reservedName' | 'memory' | 'caseDeclaration';
  readonly data: Readonly<Record<string, string | number>>;
}

/** What one language's analyser finds in a Program, for its exported file. */
export interface ProgramAnalysis {
  /** The Pins the Program names, in the board's Pin order. */
  readonly pins: readonly BoardIoPin[];
  readonly notes: readonly PortabilityNote[];
}

/** Analyses a Program in one language for one board. */
export type ProgramAnalyser = (program: string, board: BoardProfile) => ProgramAnalysis;
