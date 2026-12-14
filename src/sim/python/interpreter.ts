import { fileIndexOf, lineInFile, programLine } from '../mcu/files';
import type { Expr, Handler, Module, Stmt } from './ast';
import { parse } from './parser';
import { BUILTINS, callBuiltinMethod, compare, iterate, pyEq, binary, unary } from './operations';
import {
  isSubclass,
  formatValue,
  PyError,
  raise,
  repr,
  toStr,
  truthy,
  typeName,
  type Args,
  type Frame,
  type Gen,
  type PyExceptionValue,
  type PyFunction,
  type PyModule,
  type PyObject,
  type Suspend,
  type Value,
} from './values';

/**
 * Runs a Python-subset Program on simulated time only (ADR-0061, like
 * ADR-0008's C machine). The tree is walked by generator functions, so a
 * `time.sleep` or a used-up instruction budget can end the slice anywhere and
 * the Program carries on from there when the board runs it again. Every
 * statement costs one instruction (`instructionTime` seconds). No wall-clock
 * time is ever read.
 *
 * Interrupt handlers (#225, ADR-0087): a module asks for one with
 * `Runtime.interrupt` (a Pin's IRQ, a Timer, `micropython.schedule`) and the
 * board then runs the machine at that simulated time. The main code is
 * suspended where its slice ended (between statements, or waiting), the
 * handler runs to completion, and the slice ends; a `time.sleep` still ends
 * when it was due. Handlers never nest, and still run after the Program's
 * last line, as MicroPython keeps its IRQs and timers.
 */

/** What the REPL prints when it starts, before its first prompt (ADR-0083). */
export const REPL_GREETING = 'Type "help()" for more information.\n';

export const PY_INSTRUCTION_TIME = 1e-6;
export const PY_INSTRUCTION_BUDGET = 1000;
/** Deepest chain of function calls (recursion included). */
export const PY_MAX_CALL_DEPTH = 64;
/**
 * Where lines typed at the REPL are, as a file of the Program (`../mcu/files.ts`):
 * past any real file, so the Flow chart never highlights them.
 */
export const REPL_FILE = 999;

export interface PyRuntimeError {
  /** A code the UI words: `pyName`, `pyType`, `divisionByZero`, `pin` … */
  readonly code: string;
  readonly line: number;
  readonly data: Readonly<Record<string, string | number>>;
  /** English, for logs and tests only. */
  readonly message: string;
}

export type PySliceEnd =
  | { readonly type: 'delay' | 'budget'; readonly resumeAt: number }
  /** The Program ran to its end. */
  | { readonly type: 'end'; readonly time: number }
  | { readonly type: 'error'; readonly error: PyRuntimeError; readonly time: number };

/** What modules get from the machine: the clock and ways to end a slice. */
export interface Runtime {
  /** The Program's simulated time now (s). */
  now(): number;
  /** Sleeps for `seconds` of simulated time. */
  sleep(seconds: number): Gen<void>;
  /** Ends the slice and carries on at `time` (or sooner, if the board is woken). */
  waitUntil(time: number): Gen<void>;
  /** Text for the Serial Monitor (`print`). */
  print(text: string): void;
  /** Before reading an input: lets the solver see this slice's outputs first. */
  settle(): Gen<void>;
  /** Calls a Python value (a callback) with arguments. */
  call(f: Value, args: readonly Value[]): Gen<Value>;
  /**
   * Asks for `fn(*args)` to run as an interrupt handler (#225) the next time
   * the board runs the Program. `source` names what asked (a Pin's IRQ, a
   * Timer): one already waiting isn't queued again.
   */
  interrupt(source: string, fn: Value, args: readonly Value[]): void;
  /** Forgets a handler from `source` that hasn't started yet. */
  cancelInterrupt(source: string): void;
}

export interface PythonOptions {
  readonly instructionBudget?: number;
  readonly instructionTime?: number;
  /** The modules a Program may import, built on first import. */
  readonly modules?: (runtime: Runtime) => ReadonlyMap<string, () => PyModule>;
  /** Where `print` goes. */
  readonly print?: (text: string, time: number) => void;
  /** Builtins a board adds (`open` for the SD card's files, #248). */
  readonly builtins?: (runtime: Runtime) => ReadonlyMap<string, Value>;
  /**
   * Called before anything reads an input, with the time of the read: if the
   * board needs the solver to catch up first, the time to carry on at.
   */
  readonly settleBeforeRead?: (time: number) => number | undefined;
  /**
   * The Program's other files by module name (ADR-0083): `import mylib` runs
   * `mylib.py` once, in its own globals, and gives its module.
   */
  readonly userModules?: ReadonlyMap<string, Module>;
  /** The Program's file names in order, for tracebacks at the REPL (`main.py` first). */
  readonly fileNames?: readonly string[];
  /** The board's own modules, for `help()`. */
  readonly boardModules?: readonly string[];
}

type Signal =
  | undefined
  | { readonly kind: 'break' }
  | { readonly kind: 'continue' }
  | { readonly kind: 'return'; readonly value: Value };

const BREAK = { kind: 'break' } as const;
const CONTINUE = { kind: 'continue' } as const;

/** The data of a runtime error, as the UI words it. */
function report(e: PyExceptionValue): { code: string; data: Record<string, string | number> } {
  if (e.report) return { code: e.report.code, data: { ...e.report.data } };
  return {
    code: 'pyRaise',
    data: { type: e.type, message: e.args.map((a) => toStr(a)).join(', ') },
  };
}

/** Converts a host's `HostError` (a bad Pin, say) into a catchable Python exception. */
function asPyError(e: unknown): PyError | null {
  if (e instanceof PyError) return e;
  if (typeof e === 'object' && e !== null && 'mcuError' in e) {
    const code = String((e as { mcuError: unknown }).mcuError);
    const data = (e as { data?: Record<string, string | number> }).data ?? {};
    return new PyError({
      kind: 'exception',
      type: code === 'pin' ? 'ValueError' : 'OSError',
      args: [code === 'pin' ? `invalid pin ${String(data.pin)}` : 'device error'],
      report: { code, data },
    });
  }
  if (e instanceof RangeError)
    return new PyError({
      kind: 'exception',
      type: 'RecursionError',
      args: ['maximum recursion depth exceeded'],
      report: { code: 'stackOverflow', data: { max: PY_MAX_CALL_DEPTH } },
    });
  return null;
}

/** Statement line an exception came from, kept on the error object. */
const raisedAt = new WeakMap<PyError, number>();

/**
 * An exception an interrupt handler didn't catch: it stops the Program, and
 * no `try` in the code the handler suspended may catch it.
 */
class HandlerFailure {
  constructor(readonly error: PyError) {}
}

interface PendingHandler {
  readonly source: string;
  readonly fn: Value;
  readonly args: readonly Value[];
}

export class PythonMachine {
  private readonly budget: number;
  private readonly dt: number;
  /** The Program's globals: the entry file's, which the REPL uses too (`__main__`). */
  private readonly mainGlobals = new Map<string, Value>();
  /** The globals of the module running now (ADR-0083): a function resolves names in its own. */
  private globals = this.mainGlobals;
  private readonly userModules: ReadonlyMap<string, Module>;
  private readonly fileNames: readonly string[];
  private readonly boardModules: readonly string[];
  /** The REPL (ADR-0083): on once the Program has ended; lines typed so far of an open block. */
  private replOn = false;
  private replBlock: string[] | null = null;
  /** Commands typed at the REPL, waiting to run. */
  private readonly replQueue: string[] = [];
  /** A REPL command is running. */
  private replRunning = false;
  /** Text typed after the last line ending, kept until the line ends. */
  private replPartial = '';
  private readonly builtins = new Map<string, Value>(BUILTINS);
  private readonly modules: ReadonlyMap<string, () => PyModule>;
  private readonly loaded = new Map<string, PyModule>();
  private readonly printOut: (text: string, time: number) => void;
  private readonly settleBeforeRead: PythonOptions['settleBeforeRead'];
  private program: Gen<void> | null = null;
  private base = 0;
  private n = 0;
  private used = 0;
  private line = 0;
  private depth = 0;
  /** The top-level line that made the outermost call still running (#189). */
  private callerLine = 0;
  /** Exceptions being handled, innermost last, for a bare `raise`. */
  private readonly handling: PyError[] = [];
  private finished: PySliceEnd | null = null;
  /** Interrupt handlers waiting to run (#225), oldest first. */
  private readonly pending: PendingHandler[] = [];
  private inHandler = false;
  /** Set by `run` when handlers are to start as the main code resumes. */
  private startHandlers = false;
  /** The main code's `time.sleep` ends here (null when it isn't in one) … */
  private sleepUntil: number | null = null;
  /** … and its clock when the sleep began, or when a handler during it returned. */
  private sleepFrom = 0;
  /** Handlers running after the Program ended. */
  private idle: Gen<void> | null = null;

  constructor(
    private readonly module: Module,
    options: PythonOptions = {},
  ) {
    this.budget = Math.max(1, Math.floor(options.instructionBudget ?? PY_INSTRUCTION_BUDGET));
    this.dt = options.instructionTime ?? PY_INSTRUCTION_TIME;
    this.printOut = options.print ?? (() => undefined);
    this.settleBeforeRead = options.settleBeforeRead;
    const runtime: Runtime = {
      now: () => this.time,
      sleep: (seconds) => this.sleep(seconds),
      waitUntil: (time) => this.waitUntil(time),
      print: (text) => this.printOut(text, this.time),
      settle: () => this.settle(),
      call: (f, args) => this.call(f, { args, keywords: new Map() }),
      interrupt: (source, fn, args) => {
        if (!this.pending.some((p) => p.source === source)) this.pending.push({ source, fn, args });
      },
      cancelInterrupt: (source) => {
        const i = this.pending.findIndex((p) => p.source === source);
        if (i >= 0) this.pending.splice(i, 1);
      },
    };
    this.modules = options.modules?.(runtime) ?? new Map();
    for (const [name, value] of options.builtins?.(runtime) ?? []) this.builtins.set(name, value);
    this.userModules = options.userModules ?? new Map();
    this.fileNames = options.fileNames ?? ['main.py'];
    this.boardModules = options.boardModules ?? [];
    this.globals.set('__name__', '__main__');
    this.builtins.set('help', {
      kind: 'builtin',
      name: 'help',
      call: (a) => {
        this.printOut(this.help(a.args[0]), this.time);
        return null;
      },
    });
    this.builtins.set('print', {
      kind: 'builtin',
      name: 'print',
      call: (a) => {
        const text = (key: string, fallback: string) => {
          const v = a.keywords.get(key);
          return v === undefined || v === null ? fallback : toStr(v);
        };
        this.printOut(
          a.args.map((v) => toStr(v)).join(text('sep', ' ')) + text('end', '\n'),
          this.time,
        );
        return null;
      },
    });
  }

  /** The machine's simulated time (s). */
  get time(): number {
    return this.base + this.n * this.dt;
  }

  /** True after a runtime error or once the Program has ended. */
  get halted(): boolean {
    return this.finished !== null;
  }

  /** The line of the statement running now (or last run), 0 before the first (#189). */
  get currentLine(): number {
    return this.line;
  }

  /**
   * The top-level line that is running now: the running line itself, or,
   * inside a `def`, the module-level line that called it (#189), for the
   * Flow chart's highlight.
   */
  get entryLine(): number {
    return this.depth > 0 ? this.callerLine : this.line;
  }

  /** Whether a handler is waiting and may start now: the board then runs the Program. */
  get interruptPending(): boolean {
    return (
      this.pending.length > 0 &&
      !this.inHandler &&
      (this.finished === null || this.finished.type === 'end')
    );
  }

  /**
   * Starts or resumes the Program at `now`, until it sleeps, uses its budget,
   * ends or fails; after it has ended, runs its interrupt handlers (#225) or a
   * command typed at the REPL.
   */
  run(now: number): PySliceEnd {
    // Once the Program has ended and no handler is left to run, with the REPL
    // on, the next command typed at the REPL runs, if there is one.
    const idleWork = this.finished?.type === 'end' && (this.idle !== null || this.interruptPending);
    if (this.finished && !idleWork) {
      const next = this.replOn ? this.replQueue.shift() : undefined;
      if (next === undefined) return this.finished;
      this.finished = null;
      this.replRunning = true;
      this.program = this.replCommand(next);
    }
    const ended = this.finished?.type === 'end';
    if (this.interruptPending) {
      // At the edge, or where the main code's clock has got to if it ran ahead of the
      // solver in a busy slice: a handler starts after the statements already run.
      const clock = this.sleepUntil !== null ? this.sleepFrom : this.time;
      this.base = Math.max(now, clock);
      this.n = 0;
      this.startHandlers = !ended;
    } else if (now > this.time) {
      this.base = now;
      this.n = 0;
    }
    this.used = 0;
    try {
      if (ended) {
        // The Program has ended, but its IRQs and timers still run.
        this.idle ??= this.runHandlers();
        const step = this.idle.next();
        if (!step.done) return step.value;
        this.idle = null;
        return { type: 'end', time: this.time };
      }
      this.program ??= this.main();
      const step = this.program.next();
      if (!step.done) return step.value;
      if (this.replRunning) this.replDone();
      this.finished = { type: 'end', time: this.time };
      return this.finished;
    } catch (e) {
      const error = e instanceof HandlerFailure ? e.error : asPyError(e);
      if (error === null) throw e;
      const line = raisedAt.get(error) ?? this.line;
      if (this.replRunning) {
        // At the REPL an error is printed, as Python does, and the REPL goes on.
        this.printOut(this.traceback(line, error.message), this.time);
        this.replDone();
        this.finished = { type: 'end', time: this.time };
        return this.finished;
      }
      const { code, data } = report(error.value);
      this.finished = {
        type: 'error',
        error: { code, line, data, message: `Line ${line}: ${error.message}` },
        time: this.time,
      };
      return this.finished;
    }
  }

  private *main(): Gen<void> {
    yield* this.block(this.module.body, null);
  }

  // ---- time ----------------------------------------------------------------

  private *sleep(seconds: number): Gen<void> {
    if (!(seconds >= 0))
      raise('ValueError', 'sleep length must be non-negative', 'pyValue', { name: 'sleep' });
    const until = this.time + seconds;
    // A handler's own sleep holds up the main code too; only the main code's is kept.
    const main = !this.inHandler;
    if (main) {
      this.sleepFrom = this.time;
      this.sleepUntil = until;
    }
    this.base = until;
    this.n = 0;
    try {
      yield* this.pause({ type: 'delay', resumeAt: until });
    } finally {
      if (main) this.sleepUntil = null;
    }
  }

  private *waitUntil(time: number): Gen<void> {
    if (time > this.time) yield* this.pause({ type: 'budget', resumeAt: time });
  }

  /**
   * Ends the slice. Every slice ends here, so when the board runs the Program
   * for an interrupt (#225), the handlers run here, between statements of the
   * code they suspend, and then the slice ends again: at the end of the main
   * code's sleep if that hasn't passed, or now.
   */
  private *pause(suspend: Suspend): Gen<void> {
    yield suspend;
    while (this.startHandlers) {
      this.startHandlers = false;
      yield* this.runHandlers();
      const until = this.sleepUntil;
      const t = this.time;
      if (until !== null && until > t) {
        this.sleepFrom = t;
        this.base = until;
        this.n = 0;
        yield { type: 'delay', resumeAt: until };
      } else yield { type: 'budget', resumeAt: t };
    }
  }

  /** Runs every waiting handler to completion, one after another. */
  private *runHandlers(): Gen<void> {
    while (this.pending.length > 0) {
      const job = this.pending.shift()!;
      this.inHandler = true;
      try {
        yield* this.call(job.fn, { args: job.args, keywords: new Map() });
      } catch (e) {
        const error = asPyError(e);
        throw error === null ? e : new HandlerFailure(error);
      } finally {
        this.inHandler = false;
      }
    }
  }

  /** Lets the solver see this slice's outputs before an input is read. */
  *settle(): Gen<void> {
    for (;;) {
      const t = this.time;
      const at = this.settleBeforeRead?.(t);
      if (at === undefined || !(at > t)) return;
      yield* this.pause({ type: 'budget', resumeAt: at });
    }
  }

  // ---- statements ----------------------------------------------------------

  private *block(body: readonly Stmt[], frame: Frame | null): Gen<Signal> {
    for (const s of body) {
      if (this.used >= this.budget) yield* this.pause({ type: 'budget', resumeAt: this.time });
      this.used++;
      this.n++;
      this.line = s.line;
      let signal: Signal;
      try {
        signal = yield* this.statement(s, frame);
      } catch (e) {
        const error = asPyError(e);
        if (error === null) throw e;
        if (!raisedAt.has(error)) raisedAt.set(error, s.line);
        throw error;
      }
      if (signal !== undefined) return signal;
    }
    return undefined;
  }

  private *statement(s: Stmt, frame: Frame | null): Gen<Signal> {
    switch (s.kind) {
      case 'expr':
        yield* this.eval(s.expr, frame);
        return undefined;
      case 'assign': {
        const value = yield* this.eval(s.value, frame);
        for (const target of s.targets) yield* this.assign(target, value, frame);
        return undefined;
      }
      case 'augassign':
        yield* this.augmented(s, frame);
        return undefined;
      case 'if':
        if (truthy(yield* this.eval(s.test, frame))) return yield* this.block(s.body, frame);
        return yield* this.block(s.orelse, frame);
      case 'while':
        while (truthy(yield* this.eval(s.test, frame))) {
          const signal = yield* this.block(s.body, frame);
          if (signal === BREAK) break;
          if (signal?.kind === 'return') return signal;
          // A loop that does nothing still costs time, so `while True: pass` can't hang.
          this.n++;
          if (this.used++ >= this.budget)
            yield* this.pause({ type: 'budget', resumeAt: this.time });
        }
        return undefined;
      case 'for': {
        const iterable = yield* this.eval(s.iter, frame);
        for (const item of iterate(iterable)) {
          yield* this.assign(s.target, item, frame);
          const signal = yield* this.block(s.body, frame);
          if (signal === BREAK) break;
          if (signal?.kind === 'return') return signal;
        }
        return undefined;
      }
      case 'break':
        return BREAK;
      case 'continue':
        return CONTINUE;
      case 'pass':
      case 'global':
        return undefined;
      case 'return':
        return { kind: 'return', value: s.value ? yield* this.eval(s.value, frame) : null };
      case 'def': {
        const defaults: Value[] = [];
        for (const p of s.params) if (p.default) defaults.push(yield* this.eval(p.default, frame));
        const fn: PyFunction = {
          kind: 'function',
          name: s.name,
          def: s,
          defaults,
          closure: frame,
          globals: this.globals,
        };
        this.store(s.name, fn, frame);
        return undefined;
      }
      case 'try':
        return yield* this.tryStatement(s, frame);
      case 'with':
        return yield* this.withStatement(s, 0, frame);
      case 'raise': {
        if (s.exception === null) {
          const current = this.handling.at(-1);
          if (!current) raise('RuntimeError', 'no active exception to re-raise');
          throw current;
        }
        const v = yield* this.eval(s.exception, frame);
        if (v !== null && typeof v === 'object' && v.kind === 'exception') throw new PyError(v);
        if (v !== null && typeof v === 'object' && v.kind === 'exceptionClass')
          throw new PyError({ kind: 'exception', type: v.name, args: [] });
        return raise('TypeError', 'exceptions must derive from BaseException', 'pyType', {
          operation: 'raise',
        });
      }
      case 'import':
        for (const { module, alias } of s.names) {
          const leaf = yield* this.importModule(module);
          // `import a.b.c` binds `a`, the package holding the rest; `as x` binds the module itself.
          if (alias !== null || !module.includes('.')) this.store(alias ?? module, leaf, frame);
          else
            this.store(
              module.split('.')[0]!,
              yield* this.importModule(module.split('.')[0]!),
              frame,
            );
        }
        return undefined;
      case 'from': {
        const module = yield* this.importModule(s.module);
        // #279: `from microbit import *`: every name not starting with `_`.
        if (s.names.length === 1 && s.names[0]!.name === '*') {
          for (const [name, value] of module.attrs)
            if (!name.startsWith('_')) this.store(name, value, frame);
          return undefined;
        }
        for (const { name, alias } of s.names) {
          // `from luma.core import render`: a module inside a package.
          const value =
            module.attrs.get(name) ??
            (this.hasModule(`${s.module}.${name}`)
              ? yield* this.importModule(`${s.module}.${name}`)
              : undefined);
          if (value === undefined)
            raise('ImportError', `can't import name ${name}`, 'pyAttribute', {
              object: s.module,
              name,
            });
          this.store(alias ?? name, value, frame);
        }
        return undefined;
      }
      case 'assert':
        if (!truthy(yield* this.eval(s.test, frame))) {
          const message = s.message ? toStr(yield* this.eval(s.message, frame)) : '';
          throw new PyError({
            kind: 'exception',
            type: 'AssertionError',
            args: message ? [message] : [],
          });
        }
        return undefined;
    }
  }

  /** Whether `name` is a module, or a package of modules (`luma` for `luma.core.render`). */
  private hasModule(name: string): boolean {
    if (this.modules.has(name)) return true;
    for (const key of this.modules.keys()) if (key.startsWith(`${name}.`)) return true;
    return false;
  }

  /**
   * A module, made on first import. A dotted name (`luma.core.render`) also
   * makes its packages (`luma`, `luma.core`), each holding the next part, as
   * Python's import does.
   */
  private *importModule(name: string): Gen<PyModule> {
    const cached = this.loaded.get(name);
    if (cached) return cached;
    const own = this.userModules.get(name);
    if (own) return yield* this.runModule(name, own);
    const make = this.modules.get(name);
    if (!make && !this.hasModule(name))
      raise('ImportError', `no module named ${name}`, 'pyImport', { name });
    const module: PyModule = make ? make() : { kind: 'module', name, attrs: new Map() };
    this.loaded.set(name, module);
    const dot = name.lastIndexOf('.');
    if (dot > 0) {
      const parent = yield* this.importModule(name.slice(0, dot));
      if (parent.attrs instanceof Map && !parent.attrs.has(name.slice(dot + 1)))
        parent.attrs.set(name.slice(dot + 1), module);
    }
    return module;
  }

  /** `with a as x:` — `__enter__`, the body, then `__exit__`, which can swallow an exception. */
  private *withStatement(
    s: Extract<Stmt, { kind: 'with' }>,
    index: number,
    frame: Frame | null,
  ): Gen<Signal> {
    const item = s.items[index];
    if (item === undefined) return yield* this.block(s.body, frame);
    const manager = yield* this.eval(item.context, frame);
    const enter =
      manager !== null && typeof manager === 'object' && manager.kind === 'object'
        ? manager.cls.methods.get('__enter__')
        : undefined;
    const exit =
      manager !== null && typeof manager === 'object' && manager.kind === 'object'
        ? manager.cls.methods.get('__exit__')
        : undefined;
    if (!enter || !exit)
      raise('TypeError', `${typeName(manager)} can't be used in with`, 'pyType', {
        operation: 'with',
      });
    const self = manager as PyObject;
    const none = { args: [], keywords: new Map<string, Value>() };
    const entered = enter(self, none);
    const value = isGen(entered) ? yield* entered : entered;
    if (item.target) yield* this.assign(item.target, value, frame);
    let signal: Signal;
    try {
      signal = yield* this.withStatement(s, index + 1, frame);
    } catch (e) {
      const error = asPyError(e);
      if (error === null) throw e;
      const exited = exit(self, {
        args: [{ kind: 'exceptionClass', name: error.value.type }, error.value, null],
        keywords: new Map(),
      });
      if (truthy(isGen(exited) ? yield* exited : exited)) return undefined;
      throw error;
    }
    const exited = exit(self, { args: [null, null, null], keywords: new Map() });
    if (isGen(exited)) yield* exited;
    return signal;
  }

  /**
   * Runs one of the Program's own files as a module (ADR-0083), once, in its
   * own globals, which are its attributes. Like a call, the line that imported
   * it stays the entry line, and the running line comes back to it after.
   */
  private *runModule(name: string, body: Module): Gen<PyModule> {
    const globals = new Map<string, Value>([['__name__', name]]);
    const module: PyModule = { kind: 'module', name, attrs: globals };
    // In `loaded` first, so a module importing the one importing it gets it as it is so far.
    this.loaded.set(name, module);
    if (this.depth >= PY_MAX_CALL_DEPTH)
      raise('RecursionError', 'maximum recursion depth exceeded', 'stackOverflow', {
        max: PY_MAX_CALL_DEPTH,
      });
    const saved = this.globals;
    const line = this.line;
    if (this.depth === 0) this.callerLine = this.line;
    this.depth++;
    this.globals = globals;
    try {
      yield* this.block(body.body, null);
    } finally {
      this.depth--;
      this.globals = saved;
      this.line = line;
    }
    return module;
  }

  private *tryStatement(s: Extract<Stmt, { kind: 'try' }>, frame: Frame | null): Gen<Signal> {
    let signal: Signal;
    let pending: unknown = null;
    let failed = false;
    try {
      let caught = false;
      try {
        signal = yield* this.block(s.body, frame);
      } catch (e) {
        const error = asPyError(e);
        if (error === null) throw e;
        const handler = yield* this.matchHandler(s.handlers, error.value, frame);
        if (handler === null) throw error;
        caught = true;
        if (handler.name !== null) this.store(handler.name, error.value, frame);
        this.handling.push(error);
        try {
          signal = yield* this.block(handler.body, frame);
        } finally {
          this.handling.pop();
        }
      }
      if (!caught && signal === undefined) signal = yield* this.block(s.orelse, frame);
    } catch (e) {
      pending = e;
      failed = true;
    }
    if (s.finally.length > 0) {
      const after = yield* this.block(s.finally, frame);
      if (after !== undefined) return after;
    }
    if (failed) throw pending;
    return signal;
  }

  private *matchHandler(
    handlers: readonly Handler[],
    error: PyExceptionValue,
    frame: Frame | null,
  ): Gen<Handler | null> {
    for (const h of handlers) {
      if (h.type === null) return h;
      const type = yield* this.eval(h.type, frame);
      const classes =
        type !== null && typeof type === 'object' && type.kind === 'tuple' ? type.items : [type];
      for (const c of classes) {
        if (c === null || typeof c !== 'object' || c.kind !== 'exceptionClass')
          raise(
            'TypeError',
            'catching classes that do not inherit from BaseException is not allowed',
            'pyType',
            {
              operation: 'except',
            },
          );
        if (isSubclass(error.type, c.name)) return h;
      }
    }
    return null;
  }

  // ---- names and targets -----------------------------------------------------

  private store(name: string, value: Value, frame: Frame | null): void {
    if (frame && frame.localNames.has(name)) frame.locals.set(name, value);
    else this.globals.set(name, value);
  }

  private load(name: string, frame: Frame | null): Value {
    if (frame && frame.localNames.has(name)) {
      const v = frame.locals.get(name);
      if (v === undefined)
        raise('NameError', `local variable ${name} referenced before assignment`, 'pyName', {
          name,
        });
      return v;
    }
    for (let f = frame?.parent ?? null; f; f = f.parent) {
      if (f.localNames.has(name) && f.locals.has(name)) return f.locals.get(name)!;
    }
    const global = this.globals.get(name);
    if (global !== undefined) return global;
    const builtin = this.builtins.get(name);
    if (builtin !== undefined) return builtin;
    return raise('NameError', `name ${name} isn't defined`, 'pyName', { name });
  }

  private *assign(target: Expr, value: Value, frame: Frame | null): Gen<void> {
    switch (target.kind) {
      case 'name':
        this.store(target.name, value, frame);
        return;
      case 'tuple':
      case 'list': {
        const items = [...iterate(value)];
        if (items.length !== target.items.length)
          raise(
            'ValueError',
            `expected ${target.items.length} values to unpack, got ${items.length}`,
            'pyUnpack',
            {
              expected: target.items.length,
              found: items.length,
            },
          );
        for (let i = 0; i < items.length; i++)
          yield* this.assign(target.items[i]!, items[i]!, frame);
        return;
      }
      case 'index': {
        const object = yield* this.eval(target.object, frame);
        const index = yield* this.eval(target.index, frame);
        if (object !== null && typeof object === 'object' && object.kind === 'object') {
          setItem(object, index, value);
          return;
        }
        if (object === null || typeof object !== 'object' || object.kind !== 'list')
          raise('TypeError', `${typeName(object)} doesn't support item assignment`, 'pyType', {
            operation: '[ ]',
          });
        const i = listIndex(index, object.items.length);
        object.items[i] = value;
        return;
      }
      case 'attr': {
        const object = yield* this.eval(target.object, frame);
        const property =
          object !== null && typeof object === 'object' && object.kind === 'object'
            ? object.cls.properties?.get(target.name)
            : undefined;
        if (!property?.set)
          raise('AttributeError', `can't set ${target.name}`, 'pyAttribute', {
            object: typeName(object),
            name: target.name,
          });
        const r = property.set(object as PyObject, value);
        if (isGen(r)) yield* r;
        return;
      }
      default:
        raise('SyntaxError', 'cannot assign');
    }
  }

  private *augmented(s: Extract<Stmt, { kind: 'augassign' }>, frame: Frame | null): Gen<void> {
    const t = s.target;
    if (t.kind === 'index') {
      const object = yield* this.eval(t.object, frame);
      const index = yield* this.eval(t.index, frame);
      const current = getIndex(object, index);
      const value = binary(s.op, current, yield* this.eval(s.value, frame));
      if (object !== null && typeof object === 'object' && object.kind === 'object') {
        setItem(object, index, value);
        return;
      }
      if (object === null || typeof object !== 'object' || object.kind !== 'list')
        raise('TypeError', 'item assignment', 'pyType', { operation: '[ ]' });
      object.items[listIndex(index, object.items.length)] = value;
      return;
    }
    const current = yield* this.eval(t, frame);
    const right = yield* this.eval(s.value, frame);
    // `list += …` extends the same list, as in Python.
    if (
      s.op === '+' &&
      current !== null &&
      typeof current === 'object' &&
      current.kind === 'list'
    ) {
      current.items.push(...iterate(right));
      return;
    }
    yield* this.assign(t, binary(s.op, current, right), frame);
  }

  // ---- expressions -----------------------------------------------------------

  *eval(e: Expr, frame: Frame | null): Gen<Value> {
    switch (e.kind) {
      case 'int':
      case 'float':
      case 'str':
      case 'const':
        return e.value;
      case 'bytes':
        return { kind: 'bytes', data: e.value };
      case 'name':
        return this.load(e.name, frame);
      case 'fstr': {
        let out = '';
        for (const part of e.parts) {
          if (typeof part === 'string') {
            out += part;
            continue;
          }
          let v = yield* this.eval(part.expr, frame);
          if (part.conversion === 'r') v = repr(v);
          else if (part.conversion === 's') v = toStr(v);
          const spec = part.spec ? toStr(yield* this.eval(part.spec, frame)) : '';
          out += spec === '' ? toStr(v) : formatValue(v, spec);
        }
        return out;
      }
      case 'list': {
        const items: Value[] = [];
        for (const item of e.items) items.push(yield* this.eval(item, frame));
        return { kind: 'list', items };
      }
      case 'tuple': {
        const items: Value[] = [];
        for (const item of e.items) items.push(yield* this.eval(item, frame));
        return { kind: 'tuple', items };
      }
      case 'binary': {
        const left = yield* this.eval(e.left, frame);
        const right = yield* this.eval(e.right, frame);
        return binary(e.op, left, right);
      }
      case 'unary': {
        const v = yield* this.eval(e.operand, frame);
        return e.op === 'not' ? !truthy(v) : unary(e.op, v);
      }
      case 'bool': {
        const left = yield* this.eval(e.left, frame);
        if (e.op === 'and' ? !truthy(left) : truthy(left)) return left;
        return yield* this.eval(e.right, frame);
      }
      case 'compare': {
        let left = yield* this.eval(e.first, frame);
        for (let i = 0; i < e.ops.length; i++) {
          const right = yield* this.eval(e.rest[i]!, frame);
          if (!compare(e.ops[i]!, left, right)) return false;
          left = right;
        }
        return true;
      }
      case 'ifexp':
        return truthy(yield* this.eval(e.test, frame))
          ? yield* this.eval(e.body, frame)
          : yield* this.eval(e.orelse, frame);
      case 'call': {
        const f = yield* this.eval(e.func, frame);
        const args: Value[] = [];
        for (const a of e.args) args.push(yield* this.eval(a, frame));
        const keywords = new Map<string, Value>();
        for (const k of e.keywords) {
          if (keywords.has(k.name))
            raise('SyntaxError', `keyword argument repeated: ${k.name}`, 'pyKeyword', {
              name: k.name,
              keyword: k.name,
            });
          keywords.set(k.name, yield* this.eval(k.value, frame));
        }
        return yield* this.call(f, { args, keywords }, e.func);
      }
      case 'attr': {
        const object = yield* this.eval(e.object, frame);
        return yield* this.attribute(object, e.name);
      }
      case 'index': {
        const object = yield* this.eval(e.object, frame);
        const index = yield* this.eval(e.index, frame);
        const own =
          object !== null && typeof object === 'object' && object.kind === 'object'
            ? object.cls.methods.get('__getitem__')
            : undefined;
        if (own !== undefined) {
          const r = own(object as PyObject, { args: [index], keywords: new Map() });
          return isGen(r) ? yield* r : r;
        }
        return getIndex(object, index);
      }
      case 'slice': {
        const object = yield* this.eval(e.object, frame);
        const lower = e.lower ? yield* this.eval(e.lower, frame) : null;
        const upper = e.upper ? yield* this.eval(e.upper, frame) : null;
        const step = e.step ? yield* this.eval(e.step, frame) : null;
        return getSlice(object, lower, upper, step);
      }
    }
  }

  private *attribute(object: Value, name: string): Gen<Value> {
    if (object !== null && typeof object === 'object') {
      switch (object.kind) {
        case 'module': {
          const v = object.attrs.get(name);
          if (v !== undefined) return v;
          break;
        }
        case 'class': {
          const v = object.attrs.get(name);
          if (v !== undefined) return v;
          break;
        }
        case 'object': {
          const property = object.cls.properties?.get(name);
          if (property) {
            const r = property.get(object);
            return isGen(r) ? yield* r : r;
          }
          const method = object.cls.methods.get(name);
          if (method)
            return { kind: 'bound', self: object, name, call: (a: Args) => method(object, a) };
          // #241: a class constant read through an instance (`reader.REQIDL`).
          const constant = object.cls.attrs.get(name);
          if (constant !== undefined) return constant;
          break;
        }
        case 'exception':
          if (name === 'args') return { kind: 'tuple', items: object.args };
          break;
      }
    }
    const method = callBuiltinMethod(object, name);
    if (method) return method;
    return raise('AttributeError', `${typeName(object)} has no attribute ${name}`, 'pyAttribute', {
      object:
        object !== null && typeof object === 'object' && object.kind === 'module'
          ? object.name
          : typeName(object),
      name,
    });
  }

  /** Calls any callable value. */
  *call(f: Value, a: Args, at?: Expr): Gen<Value> {
    if (f !== null && typeof f === 'object') {
      switch (f.kind) {
        case 'function':
          return yield* this.callFunction(f, a);
        case 'builtin':
        case 'bound': {
          const r = f.call(a);
          return isGen(r) ? yield* r : r;
        }
        case 'class': {
          const r = f.construct(a);
          return isGen(r) ? yield* r : r;
        }
        case 'object':
          if (f.cls.callable) {
            const r = f.cls.callable(f, a);
            return isGen(r) ? yield* r : r;
          }
          break;
        case 'exceptionClass':
          return { kind: 'exception', type: f.name, args: a.args };
      }
    }
    const name = at?.kind === 'name' ? at.name : at?.kind === 'attr' ? at.name : typeName(f);
    return raise('TypeError', `${name} isn't callable`, 'pyNotCallable', { name });
  }

  private *callFunction(f: PyFunction, a: Args): Gen<Value> {
    const params = f.def.params;
    const locals = new Map<string, Value>();
    if (a.args.length > params.length)
      raise('TypeError', `${f.name} takes ${params.length} arguments`, 'pyArguments', {
        name: f.name,
        expected: params.length,
        found: a.args.length,
      });
    a.args.forEach((v, i) => locals.set(params[i]!.name, v));
    for (const [k, v] of a.keywords) {
      if (!params.some((p) => p.name === k))
        raise('TypeError', `${f.name} has no argument ${k}`, 'pyKeyword', {
          name: f.name,
          keyword: k,
        });
      if (locals.has(k))
        raise('TypeError', `${f.name} got ${k} twice`, 'pyKeyword', { name: f.name, keyword: k });
      locals.set(k, v);
    }
    const firstDefault = params.length - f.defaults.length;
    params.forEach((p, i) => {
      if (locals.has(p.name)) return;
      if (i >= firstDefault) locals.set(p.name, f.defaults[i - firstDefault]!);
      else
        raise('TypeError', `${f.name} is missing ${p.name}`, 'pyArguments', {
          name: f.name,
          expected: params.length,
          found: a.args.length + a.keywords.size,
        });
    });
    if (this.depth >= PY_MAX_CALL_DEPTH)
      raise('RecursionError', 'maximum recursion depth exceeded', 'stackOverflow', {
        max: PY_MAX_CALL_DEPTH,
      });
    if (this.depth === 0) this.callerLine = this.line;
    this.depth++;
    const line = this.line;
    const saved = this.globals;
    // A function finds its globals in the module it was defined in (ADR-0083).
    this.globals = f.globals ?? saved;
    try {
      const frame: Frame = { locals, localNames: f.def.locals, parent: f.closure };
      const signal = yield* this.block(f.def.body, frame);
      return signal?.kind === 'return' ? signal.value : null;
    } finally {
      this.depth--;
      this.line = line;
      this.globals = saved;
    }
  }

  // ---- the REPL (ADR-0083) ---------------------------------------------------

  /** True once the REPL is on: the Program has ended or failed, and `startRepl` was called. */
  get repl(): boolean {
    return this.replOn;
  }

  /** A command typed at the REPL is waiting to run (call `run`). */
  get replPending(): boolean {
    return this.replOn && !this.replRunning && this.replQueue.length > 0;
  }

  /**
   * Turns the REPL on once the Program has ended or stopped with an error:
   * prints its greeting and first prompt. Typed lines then run in the
   * Program's globals, the entry file's (ADR-0083).
   */
  startRepl(): void {
    if (this.replOn) return;
    this.replOn = true;
    this.globals = this.mainGlobals;
    this.depth = 0;
    this.printOut(`${REPL_GREETING}>>> `, this.time);
  }

  /**
   * Text typed at the REPL: each line is echoed after its prompt, as a
   * terminal shows it. A line ending in `:` opens a block, which goes on
   * (`... `) until a blank line. A complete command waits for `run`.
   */
  replInput(text: string): void {
    if (!this.replOn) return;
    const parts = (this.replPartial + text).split(/\r\n|\r|\n/);
    this.replPartial = parts.pop() ?? '';
    for (const line of parts) {
      this.printOut(`${line}\n`, this.time);
      if (this.replBlock) {
        if (line.trim() === '') {
          this.replQueue.push(this.replBlock.join('\n'));
          this.replBlock = null;
        } else {
          this.replBlock.push(line);
          this.printOut('... ', this.time);
        }
        continue;
      }
      if (/:\s*(#.*)?$/.test(line)) {
        this.replBlock = [line];
        this.printOut('... ', this.time);
        continue;
      }
      // A blank line runs nothing, but still gets its prompt, in turn.
      this.replQueue.push(line);
    }
  }

  /** One REPL command: an expression statement's value is printed, as Python's REPL does. */
  private *replCommand(source: string): Gen<void> {
    if (source.trim() === '') return;
    let module: Module;
    try {
      module = parse(`${source}\n`, programLine(REPL_FILE, 0));
    } catch (e) {
      const diagnostic = (e as { diagnostic?: { line: number; message: string } }).diagnostic;
      if (!diagnostic) throw e;
      const message = diagnostic.message.replace(/^Line \d+: /, '');
      this.printOut(this.traceback(diagnostic.line, `SyntaxError: ${message}`), this.time);
      return;
    }
    for (const s of module.body) {
      if (s.kind !== 'expr') {
        yield* this.block([s], null);
        continue;
      }
      if (this.used >= this.budget) yield { type: 'budget', resumeAt: this.time } satisfies Suspend;
      this.used++;
      this.n++;
      this.line = s.line;
      try {
        const value = yield* this.eval(s.expr, null);
        if (value !== null) this.printOut(`${repr(value)}\n`, this.time);
      } catch (e) {
        const error = asPyError(e);
        if (error !== null && !raisedAt.has(error)) raisedAt.set(error, s.line);
        throw e;
      }
    }
  }

  /** A REPL command has finished: the prompt for the next one. */
  private replDone(): void {
    this.replRunning = false;
    this.globals = this.mainGlobals;
    this.depth = 0;
    this.printOut('>>> ', this.time);
  }

  /** An error at the REPL, worded like Python's traceback. */
  private traceback(line: number, message: string): string {
    const index = fileIndexOf(line);
    const file = index === REPL_FILE ? '<stdin>' : (this.fileNames[index] ?? '<stdin>');
    return `Traceback (most recent call last):\n  File "${file}", line ${lineInFile(line)}\n${message}\n`;
  }

  /** `help()`: how to use the REPL; `help(x)`: what a module or value has. */
  private help(subject: Value | undefined): string {
    if (subject !== undefined && subject !== null && typeof subject === 'object') {
      if (subject.kind === 'module' || subject.kind === 'class') {
        const names = [...subject.attrs.keys()].filter((k) => !k.startsWith('__'));
        return `${subject.name} has: ${names.join(', ')}\n`;
      }
    }
    if (subject !== undefined) return `${repr(subject)} is of type ${typeName(subject)}\n`;
    const own = [...this.userModules.keys()];
    return [
      'This is the Python REPL: type a line of Python and press Enter to run it.',
      'A line ending in a colon starts a block; end the block with an empty line.',
      "Your Program's names are here, so you can read and change them.",
      `This board's modules: ${this.boardModules.join(', ') || 'none'}`,
      ...(own.length > 0 ? [`Your Program's modules: ${own.join(', ')}`] : []),
      'help(x) shows what a module or value has.',
      '',
    ].join('\n');
  }
}

export function isGen(v: unknown): v is Gen<Value> {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as { next?: unknown }).next === 'function' &&
    typeof (v as { throw?: unknown }).throw === 'function'
  );
}

/** A list or tuple index as a JavaScript one, counting negatives from the end. */
export function listIndex(index: Value, length: number): number {
  if (typeof index === 'boolean') index = index ? 1n : 0n;
  if (typeof index !== 'bigint')
    raise('TypeError', 'indices must be integers', 'pyType', { operation: '[ ]' });
  const i = Number(index < 0n ? index + BigInt(length) : index);
  if (i < 0 || i >= length)
    raise('IndexError', 'index out of range', 'indexOutOfRange', {
      index: Number(index),
      length,
    });
  return i;
}

export function getIndex(object: Value, index: Value): Value {
  if (typeof object === 'string') return object[listIndex(index, object.length)]!;
  if (object !== null && typeof object === 'object') {
    switch (object.kind) {
      case 'list':
      case 'tuple':
        return object.items[listIndex(index, object.items.length)]!;
      case 'bytes':
        return BigInt(object.data.charCodeAt(listIndex(index, object.data.length)));
      case 'range': {
        const length = Number(
          object.step > 0n
            ? object.stop > object.start
              ? (object.stop - object.start + object.step - 1n) / object.step
              : 0n
            : object.start > object.stop
              ? (object.start - object.stop - object.step - 1n) / -object.step
              : 0n,
        );
        return object.start + BigInt(listIndex(index, length)) * object.step;
      }
      case 'object':
        if (object.cls.items) return object.cls.items.get(object, index);
        break;
    }
  }
  return raise('TypeError', `${typeName(object)} isn't subscriptable`, 'pyType', {
    operation: '[ ]',
  });
}

/** `object[index] = value` on a module's object that takes item assignment (a NeoPixel strip). */
function setItem(object: PyObject, index: Value, value: Value): void {
  const set = object.cls.items?.set;
  if (!set)
    raise('TypeError', `${object.cls.name} doesn't support item assignment`, 'pyType', {
      operation: '[ ]',
    });
  set(object, index, value);
}

function getSlice(object: Value, lower: Value, upper: Value, step: Value): Value {
  const int = (v: Value): number | null => {
    if (v === null) return null;
    if (typeof v === 'bigint') return Number(v);
    if (typeof v === 'boolean') return v ? 1 : 0;
    return raise('TypeError', 'slice indices must be integers', 'pyType', { operation: '[ : ]' });
  };
  const pick = <T>(items: readonly T[]): T[] => {
    const length = items.length;
    const s = int(step) ?? 1;
    if (s === 0) raise('ValueError', 'slice step cannot be zero', 'pyValue', { name: 'slice' });
    const clamp = (v: number | null, fallback: number) => {
      if (v === null) return fallback;
      if (v < 0) v += length;
      return s > 0 ? Math.min(Math.max(v, 0), length) : Math.min(Math.max(v, -1), length - 1);
    };
    const start = clamp(int(lower), s > 0 ? 0 : length - 1);
    const stop = clamp(int(upper), s > 0 ? length : -1);
    const out: T[] = [];
    for (let i = start; s > 0 ? i < stop : i > stop; i += s) out.push(items[i]!);
    return out;
  };
  if (typeof object === 'string') return pick([...object]).join('');
  if (object !== null && typeof object === 'object') {
    if (object.kind === 'list') return { kind: 'list', items: pick(object.items) };
    if (object.kind === 'tuple') return { kind: 'tuple', items: pick(object.items) };
    if (object.kind === 'bytes') return { kind: 'bytes', data: pick([...object.data]).join('') };
  }
  return raise('TypeError', `${typeName(object)} can't be sliced`, 'pyType', {
    operation: '[ : ]',
  });
}

export { pyEq };
