import type { Diagnostic, DiagnosticCode, UnsupportedFeature } from '../../sim/mcu';
import { m } from '../../paraglide/messages.js';
import type { ProgramError } from './serial-log';

/**
 * Plain-English wording for program errors (#98, #100): compile diagnostics
 * from the C-subset compiler and runtime errors from a Run. The compiler gives
 * codes and data only, so every word the learner sees comes from Paraglide.
 */
type Data = Readonly<Record<string, string | number>>;
const s = (value: string | number | undefined) => String(value ?? '');

const FEATURES: Readonly<Record<UnsupportedFeature, () => string>> = {
  pointer: m['code.feature.pointer'],
  reference: m['code.feature.reference'],
  struct: m['code.feature.struct'],
  class: m['code.feature.class'],
  union: m['code.feature.union'],
  enum: m['code.feature.enum'],
  include: m['code.feature.include'],
  preprocessor: m['code.feature.preprocessor'],
  macroFunction: m['code.feature.macroFunction'],
  charArray: m['code.feature.charArray'],
  dynamicMemory: m['code.feature.dynamicMemory'],
  goto: m['code.feature.goto'],
  multiArray: m['code.feature.multiArray'],
  interrupt: m['code.feature.interrupt'],
  typedef: m['code.feature.typedef'],
  template: m['code.feature.template'],
  serialInput: m['code.feature.serialInput'],
  longLong: m['code.feature.longLong'],
  userClass: m['code.feature.userClass'],
  generator: m['code.feature.generator'],
  async: m['code.feature.async'],
  lambda: m['code.feature.lambda'],
  with: m['code.feature.with'],
  decorator: m['code.feature.decorator'],
  dict: m['code.feature.dict'],
  comprehension: m['code.feature.comprehension'],
  nonlocal: m['code.feature.nonlocal'],
  del: m['code.feature.del'],
  star: m['code.feature.star'],
  loopElse: m['code.feature.loopElse'],
  walrus: m['code.feature.walrus'],
  complex: m['code.feature.complex'],
};

/** The name of an unsupported feature, e.g. "pointers (*)". */
export function featureName(feature: string): string {
  return FEATURES[feature as UnsupportedFeature]?.() ?? feature;
}

const DIAGNOSTICS: Readonly<Record<DiagnosticCode, (d: Data) => string>> = {
  syntax: (d) => m['code.error.syntax']({ expected: s(d.expected), found: s(d.found) }),
  unexpectedCharacter: (d) => m['code.error.unexpectedCharacter']({ character: s(d.character) }),
  invalidNumber: (d) => m['code.error.invalidNumber']({ text: s(d.text) }),
  numberTooLarge: (d) => m['code.error.numberTooLarge']({ text: s(d.text) }),
  sourceTooLong: (d) => m['code.error.sourceTooLong']({ max: s(d.max) }),
  tooDeep: () => m['code.error.tooDeep'](),
  unsupported: (d) => m['code.error.unsupported']({ feature: featureName(s(d.feature)) }),
  unknownName: (d) => m['code.error.unknownName']({ name: s(d.name) }),
  unknownType: (d) => m['code.error.unknownType']({ name: s(d.name) }),
  duplicateName: (d) => m['code.error.duplicateName']({ name: s(d.name) }),
  typeMismatch: (d) =>
    d.expected !== undefined && d.found !== undefined
      ? m['code.error.typeMismatch']({ expected: s(d.expected), found: s(d.found) })
      : m['code.error.typeMismatchGeneral'](),
  wrongArgumentCount: (d) =>
    m['code.error.wrongArgumentCount']({
      name: s(d.name),
      expected: s(d.expected),
      found: s(d.found),
    }),
  notAssignable: () => m['code.error.notAssignable'](),
  notAnArray: (d) => m['code.error.notAnArray']({ name: s(d.name) }),
  notAFunction: (d) => m['code.error.notAFunction']({ name: s(d.name) }),
  notConstant: () => m['code.error.notConstant'](),
  arraySize: () => m['code.error.arraySize'](),
  tooManyInitialisers: (d) =>
    m['code.error.tooManyInitialisers']({ expected: s(d.expected), found: s(d.found) }),
  duplicateCase: (d) => m['code.error.duplicateCase']({ value: s(d.value) }),
  caseOutsideSwitch: () => m['code.error.caseOutsideSwitch'](),
  tooMuchMemory: (d) => m['code.error.tooMuchMemory']({ max: s(d.max) }),
  missingFunction: (d) => m['code.error.missingFunction']({ name: s(d.name) }),
  breakOutsideLoop: () => m['code.error.breakOutsideLoop'](),
  continueOutsideLoop: () => m['code.error.continueOutsideLoop'](),
  returnValue: (d) => m['code.error.returnValue']({ name: s(d.name) }),
  missingReturnValue: (d) => m['code.error.missingReturnValue']({ name: s(d.name) }),
  unknownLibrary: (d) => m['code.error.unknownLibrary']({ name: s(d.name) }),
  libraryNotIncluded: (d) =>
    m['code.error.libraryNotIncluded']({ name: s(d.name), library: s(d.library) }),
  indentation: () => m['code.error.indentation'](),
  unknownModule: (d) => m['code.error.unknownModule']({ name: s(d.name) }),
  noAnalogInputs: () => m['code.error.noAnalogInputs'](),
  returnOutsideFunction: () => m['code.error.returnOutsideFunction'](),
  libraryNotOnBoard: (d) => m['code.error.libraryNotOnBoard']({ name: s(d.name) }),
  libraryNotOnChip: (d) => m['code.error.libraryNotOnChip']({ name: s(d.name) }),
};

/** What went wrong, without the line number (the inline marker is on the line already). */
export function diagnosticText(diagnostic: Pick<Diagnostic, 'code' | 'data'>): string {
  return DIAGNOSTICS[diagnostic.code]?.(diagnostic.data) ?? m['code.error.unknown']();
}

/** "Line 3: Expected ; but found int.", or "mylib.py, line 3: …" in a Program of several files. */
export function diagnosticLine(
  diagnostic: Pick<Diagnostic, 'code' | 'data' | 'line' | 'file'>,
): string {
  const text = diagnosticText(diagnostic);
  return diagnostic.file === undefined
    ? m['code.error.atLine']({ line: diagnostic.line, text })
    : m['code.error.atFileLine']({ file: diagnostic.file, line: diagnostic.line, text });
}

/** Problems the board's host reports (`host` errors), by their `reason`. */
const HOST: Readonly<Record<string, (d: Data) => string>> = {
  analogPin: (d) => m['code.runtime.analogPin']({ pin: s(d.pin) }),
  inputOnly: (d) => m['code.runtime.inputOnly']({ pin: s(d.pin) }),
  // Pin interrupts (#225).
  noInterrupt: (d) => m['code.runtime.noInterrupt']({ pin: s(d.pin) }),
  interruptNumber: (d) => m['code.runtime.interruptNumber']({ number: s(d.number) }),
  interruptMode: () => m['code.runtime.interruptMode'](),
};

const RUNTIME: Readonly<Record<string, (d: Data) => string>> = {
  divisionByZero: () => m['code.runtime.divisionByZero'](),
  indexOutOfRange: (d) =>
    m['code.runtime.indexOutOfRange']({ index: s(d.index), size: s(d.length) }),
  stackOverflow: () => m['code.runtime.stackOverflow'](),
  pin: (d) => m['code.runtime.pin']({ pin: s(d.pin) }),
  host: (d) => HOST[s(d.reason)]?.(d) ?? m['code.runtime.unknown'](),
  compile: () => m['code.runtime.compile'](),
  // Python (#177): the interpreter reports Python exceptions with these codes.
  pyName: (d) => m['code.runtime.pyName']({ name: s(d.name) }),
  pyAttribute: (d) => m['code.runtime.pyAttribute']({ object: s(d.object), name: s(d.name) }),
  pyType: (d) => m['code.runtime.pyType']({ operation: s(d.operation) }),
  pyNotCallable: (d) => m['code.runtime.pyNotCallable']({ name: s(d.name) }),
  pyArguments: (d) =>
    m['code.runtime.pyArguments']({
      name: s(d.name),
      expected: s(d.expected),
      found: s(d.found),
    }),
  pyKeyword: (d) => m['code.runtime.pyKeyword']({ name: s(d.name), keyword: s(d.keyword) }),
  pyValue: (d) => m['code.runtime.pyValue']({ name: s(d.name) }),
  pyUnpack: (d) => m['code.runtime.pyUnpack']({ expected: s(d.expected), found: s(d.found) }),
  pyOS: (d) => m['code.runtime.pyOS']({ errno: s(d.errno) }),
  pyRaise: (d) => m['code.runtime.pyRaise']({ type: s(d.type), message: s(d.message) }),
  pyImport: (d) => m['code.runtime.pyImport']({ name: s(d.name) }),
  pyOverflow: () => m['code.runtime.pyOverflow'](),
  pySerialPort: (d) => m['code.runtime.pySerialPort']({ port: s(d.port) }),
  pyInputOnly: (d) => m['code.runtime.pyInputOnly']({ pin: s(d.pin) }),
  pyNetwork: (d) => m['code.runtime.pyNetwork']({ errno: s(d.errno) }),
  noAnalogInputs: () => m['code.runtime.noAnalogInputs'](),
};

/** "The program stopped on line 12: it divided by zero." (naming its file, for several files) */
export function runtimeErrorText(
  error: Pick<ProgramError, 'code' | 'data' | 'line' | 'file'>,
): string {
  const what = RUNTIME[error.code]?.(error.data) ?? m['code.runtime.unknown']();
  if (error.line <= 0) return m['code.runtime.stopped']({ text: what });
  return error.file === undefined
    ? m['code.runtime.stoppedAtLine']({ line: error.line, text: what })
    : m['code.runtime.stoppedAtFileLine']({ file: error.file, line: error.line, text: what });
}
