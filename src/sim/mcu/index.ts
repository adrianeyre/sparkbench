/**
 * The microcontroller: a C-subset interpreter for Arduino-style programs
 * (ADR-0008, #98). See docs/microcontroller-c-subset.md for the language.
 */
export {
  compileProgram,
  boardCompileOptions,
  serialPortNames,
  type BoardCompileInfo,
  BUILTIN_NAMES,
  NANO_CONSTANTS,
  type CompileOptions,
  type CompiledProgram,
  type CompiledFunction,
  type HostCall,
  type CompileResult,
} from './compiler';
export {
  DIAGNOSTIC_CODES,
  UNSUPPORTED_FEATURES,
  type Diagnostic,
  type DiagnosticCode,
  type UnsupportedFeature,
} from './diagnostics';
export {
  Machine,
  HostError,
  INSTRUCTION_TIME,
  INSTRUCTION_BUDGET,
  MAX_CALL_DEPTH,
  RUNTIME_ERROR_CODES,
  type HostArg,
  type HostArray,
  hostArray,
  arrayValues,
  type McuHost,
  type MachineOptions,
  type MachinePins,
  type RuntimeError,
  type RuntimeErrorCode,
  type SliceEnd,
} from './machine';
export { LIBRARY_HEADERS, LIBRARY_CLASSES, type LibraryClass } from './libraries';
export { lex, lexProgram } from './lexer';
export {
  FILE_LINE_STRIDE,
  fileIndexOf,
  lineInFile,
  locate,
  placeDiagnostic,
  programLine,
  type SourceFile,
} from './files';
export { parse } from './parser';
export type { Block, Expr, FunctionDecl, Stmt, TopLevel, VarDecl } from './ast';
export type { Span } from './diagnostics';
export { SIZE_OF, type Scalar } from './types';
