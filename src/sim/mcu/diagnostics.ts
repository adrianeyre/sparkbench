/**
 * Compile-time diagnostics for microcontroller programs (#98).
 *
 * Each diagnostic has a closed `code` and plain `data`; the UI words it in the
 * learner's language. `message` is English for logs and tests only.
 */

export const DIAGNOSTIC_CODES = [
  /** data: { expected, found } (token texts, e.g. ';' and 'int') */
  'syntax',
  /** data: { character } */
  'unexpectedCharacter',
  /** data: { text } */
  'invalidNumber',
  /** data: { text } */
  'numberTooLarge',
  /** data: { length, max } */
  'sourceTooLong',
  /** data: { max } (nesting depth) */
  'tooDeep',
  /** data: { feature } */
  'unsupported',
  /** data: { name } */
  'unknownName',
  /** data: { name } (an unknown type, e.g. a library class such as `Servo`) */
  'unknownType',
  /** data: { name } */
  'duplicateName',
  /** data: { expected?, found? } (type names, e.g. 'int', 'unsigned long', 'int[]', 'void', 'string') */
  'typeMismatch',
  /** data: { name, expected, found } */
  'wrongArgumentCount',
  /** data: { name? } (assigning to a constant, a literal or an array) */
  'notAssignable',
  /** data: { name } */
  'notAnArray',
  /** data: { name } */
  'notAFunction',
  /** data: {} (an array size, case label or static initialiser must be a constant) */
  'notConstant',
  /** data: { size } (an array size that is zero, negative, too large or missing) */
  'arraySize',
  /** data: { expected, found } */
  'tooManyInitialisers',
  /** data: { value } */
  'duplicateCase',
  /** data: {} */
  'caseOutsideSwitch',
  /** data: { max } (bytes of variables) */
  'tooMuchMemory',
  /** data: { name } (`setup`, `loop`, or a function declared without a body) */
  'missingFunction',
  /** data: {} */
  'breakOutsideLoop',
  /** data: {} */
  'continueOutsideLoop',
  /** data: { name } (a `void` function returns a value) */
  'returnValue',
  /** data: { name } (a non-void function has `return;` with no value) */
  'missingReturnValue',
  /** data: { name } (`#include <name.h>` of a header that isn't a Built-in library) */
  'unknownLibrary',
  /** data: { name, library } (a library class used without its `#include`) */
  'libraryNotIncluded',
  /** data: {} (Python: a line's indentation doesn't match the block it is in; ADR-0061) */
  'indentation',
  /** data: { name } (Python: an `import` of a module the board doesn't have) */
  'unknownModule',
  // A board with no analog inputs (the Pi-style board) asked for an ADC (#227).
  'noAnalogInputs',
  /** data: {} (Python: `return` outside a `def`) */
  'returnOutsideFunction',
  /** data: { name } (`#include <WiFi.h>` on a board without Wi-Fi, ADR-0064) */
  'libraryNotOnBoard',
  /**
   * data: { name } (#269: a library for hardware the chip hasn't got:
   * `Wire.h` on an ATtiny85, which has a USI instead, or `TinyWireM.h` on
   * anything but an ATtiny85)
   */
  'libraryNotOnChip',
] as const;

export type DiagnosticCode = (typeof DIAGNOSTIC_CODES)[number];

export const UNSUPPORTED_FEATURES = [
  'pointer',
  'reference',
  'struct',
  'class',
  'union',
  'enum',
  'include',
  'preprocessor',
  'macroFunction',
  'charArray',
  'dynamicMemory',
  'goto',
  'multiArray',
  'interrupt',
  'typedef',
  'template',
  'serialInput',
  'longLong',
  // Python (ADR-0061)
  'userClass',
  'generator',
  'async',
  'lambda',
  'with',
  'decorator',
  'dict',
  'comprehension',
  'nonlocal',
  'del',
  'star',
  'loopElse',
  'walrus',
  'complex',
] as const;

export type UnsupportedFeature = (typeof UNSUPPORTED_FEATURES)[number];

export interface Diagnostic {
  readonly code: DiagnosticCode;
  /** 1-based. */
  readonly line: number;
  /** 1-based. */
  readonly column: number;
  readonly endLine: number;
  /** Exclusive, 1-based; at least `column + 1` on the same line. */
  readonly endColumn: number;
  readonly data: Readonly<Record<string, string | number>>;
  /** English, for logs and tests only; the UI words it from code + data. */
  readonly message: string;
  /**
   * The Program file the lines are in (ADR-0083): set for a Program of
   * several files, absent for one compiled from a single text.
   */
  readonly file?: string;
}

/** A source range: 1-based, end column exclusive. */
export interface Span {
  readonly line: number;
  readonly column: number;
  readonly endLine: number;
  readonly endColumn: number;
}

export function joinSpans(a: Span, b: Span): Span {
  return { line: a.line, column: a.column, endLine: b.endLine, endColumn: b.endColumn };
}

const MESSAGES: Record<DiagnosticCode, (d: Record<string, string | number>) => string> = {
  syntax: (d) => `Expected ${String(d.expected)} but found ${String(d.found)}`,
  unexpectedCharacter: (d) => `Unexpected character '${String(d.character)}'`,
  invalidNumber: (d) => `'${String(d.text)}' is not a valid number`,
  numberTooLarge: (d) => `The number ${String(d.text)} is too large`,
  sourceTooLong: (d) => `The program is too long (${d.length} characters, at most ${d.max})`,
  tooDeep: (d) => `The code is nested too deeply (at most ${d.max} levels)`,
  unsupported: (d) => `${String(d.feature)} is not supported`,
  unknownName: (d) => `'${String(d.name)}' is not declared`,
  unknownType: (d) => `'${String(d.name)}' is not a known type`,
  duplicateName: (d) => `'${String(d.name)}' is already declared`,
  typeMismatch: (d) =>
    d.expected === undefined
      ? `A value of type ${String(d.found)} can't be used here`
      : `Expected ${String(d.expected)} but found ${String(d.found)}`,
  wrongArgumentCount: (d) =>
    `'${String(d.name)}' takes ${d.expected} argument(s) but was given ${d.found}`,
  notAssignable: (d) =>
    d.name === undefined ? `This can't be assigned to` : `'${String(d.name)}' can't be changed`,
  notAnArray: (d) => `'${String(d.name)}' is not an array`,
  notAFunction: (d) => `'${String(d.name)}' is not a function`,
  notConstant: () => `This must be a constant value`,
  arraySize: (d) => `${String(d.size)} is not a valid array size`,
  tooManyInitialisers: (d) => `Too many initial values (${d.found}, at most ${d.expected})`,
  duplicateCase: (d) => `case ${String(d.value)} appears twice`,
  caseOutsideSwitch: () => `case or default outside a switch`,
  tooMuchMemory: (d) => `The variables need too much memory (at most ${d.max} bytes)`,
  missingFunction: (d) => `The program needs a function '${String(d.name)}'`,
  breakOutsideLoop: () => `break outside a loop or switch`,
  continueOutsideLoop: () => `continue outside a loop`,
  returnValue: (d) => `'${String(d.name)}' is void, so it can't return a value`,
  missingReturnValue: (d) => `'${String(d.name)}' must return a value`,
  unknownLibrary: (d) => `There is no Built-in library called ${String(d.name)}`,
  libraryNotIncluded: (d) =>
    `'${String(d.name)}' needs #include <${String(d.library)}.h> at the top of the program`,
  indentation: () => `The indentation doesn't match the lines above`,
  unknownModule: (d) => `There is no module called ${String(d.name)} on this board`,
  noAnalogInputs: () =>
    'This board has no analog inputs: read the sensor through an ADC such as the MCP3008',
  returnOutsideFunction: () => `return outside a function`,
  libraryNotOnBoard: (d) => `This board has no ${String(d.name)} library: it needs a Wi-Fi board`,
  libraryNotOnChip: (d) =>
    `This chip has no hardware for ${String(d.name)}: on an ATtiny85 use TinyWireM for I2C`,
};

export function makeDiagnostic(
  code: DiagnosticCode,
  span: Span,
  data: Record<string, string | number> = {},
): Diagnostic {
  const endColumn =
    span.endLine === span.line ? Math.max(span.endColumn, span.column + 1) : span.endColumn;
  return {
    code,
    line: span.line,
    column: span.column,
    endLine: span.endLine,
    endColumn,
    data,
    message: `Line ${span.line}: ${MESSAGES[code](data)}`,
  };
}

/** Thrown inside the compiler to abandon the current statement; never escapes `compileProgram`. */
export class CompileError extends Error {
  readonly diagnostic: Diagnostic;
  constructor(diagnostic: Diagnostic) {
    super(diagnostic.message);
    this.diagnostic = diagnostic;
  }
}

export function fail(
  code: DiagnosticCode,
  span: Span,
  data: Record<string, string | number> = {},
): never {
  throw new CompileError(makeDiagnostic(code, span, data));
}

export function unsupported(feature: UnsupportedFeature, span: Span): never {
  return fail('unsupported', span, { feature });
}
