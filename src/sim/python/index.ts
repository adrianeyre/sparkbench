/**
 * The Python-subset interpreter (ADR-0061, #177): MicroPython on the
 * Pico-style board and Python on the Pi-style single-board computer. See
 * docs/microcontroller-python-subset.md for the language and modules.
 *
 * `compilePython` checks a Program (syntax, unsupported features, imports)
 * and returns its syntax tree; `createPythonMachine` runs it on a board host.
 */
import type { BoardProfile } from '../../model';
import { CompileError, makeDiagnostic, type Diagnostic } from '../mcu/diagnostics';
import { placeDiagnostic, programLine, type SourceFile } from '../mcu/files';
import type { Module, Stmt } from './ast';
import { PythonMachine, type PythonOptions } from './interpreter';
import { createBuiltins, createModules, type PythonBoard, type PythonHost } from './modules';
import { parse } from './parser';

export type PythonCompileResult =
  | {
      readonly ok: true;
      /** The entry file's syntax tree (`main.py`, or the one text). */
      readonly program: Module;
      /**
       * The Program's other files by module name (`mylib.py` is `mylib`), for
       * `import` (ADR-0083). Their lines are Program lines (`../mcu/files.ts`).
       */
      readonly modules: ReadonlyMap<string, Module>;
    }
  | { readonly ok: false; readonly errors: readonly Diagnostic[] };

export interface PythonCompileOptions {
  /** Modules the board offers; importing any other is an `unknownModule` error. Default: any. */
  readonly modules?: readonly string[];
  /**
   * False on a board with no ADC (the Pi-style board): a Program that reads
   * `machine.ADC` gets a `noAnalogInputs` error pointing to an ADC chip (#227).
   */
  readonly analogInputs?: boolean;
}

/** The compile options for a board's Python Programs: its modules, and whether it has an ADC. */
export function pythonCompileOptions(board: BoardProfile | undefined): PythonCompileOptions {
  return { modules: board?.pythonModules ?? [], analogInputs: (board?.adcBits ?? 1) > 0 };
}

/** Whether an import brings in `machine.ADC` (`from machine import ADC`, or `machine.ADC(…)`). */
function readsAdc(s: Extract<Stmt, { kind: 'import' | 'from' }>, source: string): boolean {
  if (s.kind === 'from') return s.module === 'machine' && s.names.some((n) => n.name === 'ADC');
  return s.names.some((n) => n.module === 'machine') && /\.ADC\s*\(/.test(source);
}

/** Every `import` and `from … import` in a body, nested blocks included. */
function* imports(body: readonly Stmt[]): Generator<Extract<Stmt, { kind: 'import' | 'from' }>> {
  for (const s of body) {
    if (s.kind === 'import' || s.kind === 'from') yield s;
    else if (s.kind === 'if') {
      yield* imports(s.body);
      yield* imports(s.orelse);
    } else if (s.kind === 'while' || s.kind === 'for' || s.kind === 'def' || s.kind === 'with')
      yield* imports(s.body);
    else if (s.kind === 'try') {
      yield* imports(s.body);
      for (const h of s.handlers) yield* imports(h.body);
      yield* imports(s.orelse);
      yield* imports(s.finally);
    }
  }
}

/** A Python file's module name: `mylib.py` is `mylib`. */
export function moduleName(file: string): string {
  return file.replace(/\.py$/, '');
}

/** The first import in a module of a name that is neither the board's nor the Program's. */
function unknownImport(
  module: Module,
  allowed: readonly string[] | undefined,
  own: ReadonlySet<string>,
): Diagnostic | null {
  if (!allowed) return null;
  for (const s of imports(module.body)) {
    const names = s.kind === 'import' ? s.names.map((n) => n.module) : [s.module];
    // A package (`luma.core`) is known when one of its modules (`luma.core.render`) is.
    const unknown = names.find(
      (n) => !allowed.includes(n) && !allowed.some((a) => a.startsWith(`${n}.`)) && !own.has(n),
    );
    if (unknown !== undefined) return makeDiagnostic('unknownModule', s, { name: unknown });
  }
  return null;
}

/**
 * Parses and checks a Python Program: one text, or the files of a Program
 * (ADR-0083), the entry file first, whose other files are modules it can
 * import. Errors in a Program of several files name their file. Never throws.
 */
export function compilePython(
  source: string | readonly SourceFile[],
  options: PythonCompileOptions = {},
): PythonCompileResult {
  const files: readonly SourceFile[] =
    typeof source === 'string' ? [{ name: 'main.py', text: source }] : source;
  const several = files.length > 1;
  const own = new Set(files.slice(1).map((f) => moduleName(f.name)));
  const parsed: Module[] = [];
  const errors: Diagnostic[] = [];
  files.forEach((file, index) => {
    let module: Module;
    try {
      module = parse(file.text, programLine(index, 0));
    } catch (e) {
      if (e instanceof CompileError) {
        errors.push(e.diagnostic);
        return;
      }
      throw e;
    }
    const adc =
      options.analogInputs === false
        ? [...imports(module.body)].find((s) => readsAdc(s, file.text))
        : undefined;
    const unknown = adc
      ? makeDiagnostic('noAnalogInputs', adc, {})
      : unknownImport(module, options.modules, own);
    if (unknown) errors.push(unknown);
    else parsed.push(module);
  });
  if (errors.length > 0)
    return { ok: false, errors: several ? errors.map((d) => placeDiagnostic(d, files)) : errors };
  const modules = new Map<string, Module>();
  files.forEach((file, index) => {
    if (index > 0) modules.set(moduleName(file.name), parsed[index]!);
  });
  return { ok: true, program: parsed[0]!, modules };
}

/** A machine running `program` on a board, with the board's modules. */
export function createPythonMachine(
  program: Module,
  host: PythonHost,
  board: PythonBoard,
  modules: readonly string[],
  options: Omit<PythonOptions, 'modules' | 'builtins' | 'print' | 'settleBeforeRead'> = {},
): PythonMachine {
  return new PythonMachine(program, {
    boardModules: modules,
    ...options,
    modules: (runtime) => createModules(host, board, runtime, modules),
    builtins: (runtime) => createBuiltins(host, runtime, modules),
    print: (text, time) => host.serialWrite(text, time),
    settleBeforeRead: (time) => host.settleBeforeRead?.(time),
  });
}

export {
  PythonMachine,
  PY_INSTRUCTION_BUDGET,
  PY_INSTRUCTION_TIME,
  PY_MAX_CALL_DEPTH,
  REPL_FILE,
  REPL_GREETING,
  type PythonOptions,
  type PyRuntimeError,
  type PySliceEnd,
  type Runtime,
} from './interpreter';
export {
  MICROPYTHON_MODULES,
  PI_MODULES,
  type PythonBoard,
  type PythonHost,
  type SpiBus,
} from './modules';
export type { Module as PythonProgram } from './ast';
export type { Diagnostic };
