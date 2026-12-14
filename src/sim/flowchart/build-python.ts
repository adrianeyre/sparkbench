import type { SourceFile } from '../mcu/files';
import { compilePython } from '../python';
import type { Expr, Module, Stmt } from '../python/ast';
import type { FlowResult } from './c';
import { placeChart, sourceLines } from './files';
import { shorten } from './text';
import type { FlowBlock, FlowChart, LineRange, PythonProgramFlow } from './types';

/**
 * Builds the Flow chart of a Python-subset Program (#177, #189) from its
 * syntax tree: one chart for the module, run once from the top, and one for
 * each `def`. `if`/`elif`/`else`, `while` and `for` are decisions; a call to
 * one of the Program's own functions can be opened to that function's chart.
 * Only a Program that parses gets a chart; otherwise its errors come back.
 *
 * A Program of several files (ADR-0083): the module chart is the entry
 * file's, and a function in another file is under its module's name
 * (`mylib.blink`), opened from `mylib.blink()` or, after
 * `from mylib import blink`, from `blink()`.
 */
export function buildPythonFlow(
  source: string | readonly SourceFile[],
): FlowResult<PythonProgramFlow> {
  const files = typeof source === 'string' ? [{ name: 'main.py', text: source }] : source;
  const compiled = compilePython(files);
  if (!compiled.ok) return { ok: false, errors: compiled.errors };
  const modules: [string, Module][] = [['', compiled.program], ...compiled.modules];
  // Each file's own functions, by the name a chart has (`blink`, or `mylib.blink` in mylib.py).
  const qualified = (module: string, name: string) => (module === '' ? name : `${module}.${name}`);
  const defsOf = new Map(modules.map(([name, m]) => [name, [...definitions(m.body)]]));
  const all = new Set(
    modules.flatMap(([module]) => defsOf.get(module)!.map((d) => qualified(module, d.name))),
  );
  const line = sourceLines(files);
  const functions = new Map<string, FlowChart>();
  let main: FlowChart | null = null;
  for (const [module, tree] of modules) {
    const resolve = resolver(module, tree, all, new Set(compiled.modules.keys()));
    const builder = new Builder(line, resolve);
    for (const def of defsOf.get(module)!) {
      const name = qualified(module, def.name);
      if (!functions.has(name)) functions.set(name, placeChart(builder.chart(name, def, def.body)));
    }
    if (module === '') {
      const last = Math.max(1, files[0]!.text.split('\n').length);
      main = builder.chart(
        '__main__',
        { line: 1, column: 1, endLine: last, endColumn: 1 },
        tree.body,
      );
    }
  }
  return { ok: true, flow: { language: 'python', main: main!, functions } };
}

/**
 * How calls in one file name the Program's functions: `f()` is that file's own
 * `f`, or one it imported with `from mylib import f`; `mylib.f()` is `f` in
 * mylib.py, for a module it imported.
 */
function resolver(
  module: string,
  tree: Module,
  functions: ReadonlySet<string>,
  modules: ReadonlySet<string>,
): (call: Expr) => string | null {
  const qualify = (name: string) => (module === '' ? name : `${module}.${name}`);
  const imported = new Map<string, string>();
  const aliases = new Map<string, string>();
  for (const s of tree.body) {
    if (s.kind === 'from' && modules.has(s.module))
      for (const n of s.names) imported.set(n.alias ?? n.name, `${s.module}.${n.name}`);
    if (s.kind === 'import')
      for (const n of s.names)
        if (modules.has(n.module)) aliases.set(n.alias ?? n.module, n.module);
  }
  return (func) => {
    if (func.kind === 'name') {
      const own = qualify(func.name);
      if (functions.has(own)) return own;
      const from = imported.get(func.name);
      return from !== undefined && functions.has(from) ? from : null;
    }
    if (func.kind === 'attr' && func.object.kind === 'name') {
      const target = aliases.get(func.object.name);
      const name = target === undefined ? null : `${target}.${func.name}`;
      return name !== null && functions.has(name) ? name : null;
    }
    return null;
  };
}

type Def = Extract<Stmt, { kind: 'def' }>;

/** Every `def` with its name, nested ones too (the first one of a name wins). */
function* definitions(body: readonly Stmt[]): Generator<Def> {
  for (const s of body) {
    if (s.kind === 'def') {
      yield s;
      yield* definitions(s.body);
    } else for (const inner of bodies(s)) yield* definitions(inner);
  }
}

/** The statement lists inside a compound statement. */
function bodies(s: Stmt): (readonly Stmt[])[] {
  switch (s.kind) {
    case 'if':
      return [s.body, s.orelse];
    case 'while':
    case 'for':
    case 'def':
    case 'with':
      return [s.body];
    case 'try':
      return [s.body, ...s.handlers.map((h) => h.body), s.orelse, s.finally];
    default:
      return [];
  }
}

class Builder {
  private chartName = '';
  private next = 0;

  constructor(
    private readonly sourceLine: (line: number) => string,
    /** The chart name a call's function is, if it is one of the Program's own. */
    private readonly resolve: (func: Expr) => string | null,
  ) {}

  chart(name: string, at: Stmt | LineRangeSpan, body: readonly Stmt[]): FlowChart {
    this.chartName = name;
    this.next = 0;
    const isDef = 'kind' in at;
    return {
      name,
      heading: isDef ? this.headLine(at.line) : name,
      lines: isDef ? { from: at.line, to: lastLine(at) } : { from: at.line, to: at.endLine },
      blocks: this.sequence(body),
    };
  }

  private sequence(stmts: readonly Stmt[]): FlowBlock[] {
    return stmts.flatMap((s) => this.statement(s));
  }

  private statement(s: Stmt): FlowBlock[] {
    switch (s.kind) {
      // A definition, not a step: its chart opens from the calls to it.
      case 'def':
      case 'pass':
      case 'global':
        return [];
      case 'try':
        // The steps it tries, then its `else` and `finally`; handlers run only on an error.
        return [...this.sequence(s.body), ...this.sequence(s.orelse), ...this.sequence(s.finally)];
      case 'break':
      case 'continue':
        return [{ ...this.base(s, []), kind: 'jump', construct: s.kind }];
      case 'return':
        return [{ ...this.base(s, [s.value]), kind: 'jump', construct: 'return' }];
      case 'expr':
        return [this.action(s, [s.expr])];
      case 'assign':
        return [this.action(s, [...s.targets, s.value])];
      case 'augassign':
        return [this.action(s, [s.target, s.value])];
      case 'raise':
        return [this.action(s, [s.exception])];
      case 'assert':
        return [this.action(s, [s.test, s.message])];
      case 'import':
      case 'from':
        return [this.action(s, [])];
      case 'with':
        // Opening the context manager is a step; its body follows.
        return [
          this.action(
            s,
            s.items.map((i) => i.context),
          ),
          ...this.sequence(s.body),
        ];
      case 'if':
        return [
          this.decision(
            s,
            'if',
            [s.test],
            [
              { label: 'yes', blocks: this.sequence(s.body) },
              { label: 'no', blocks: this.sequence(s.orelse) },
            ],
          ),
        ];
      case 'while':
        return [
          this.decision(
            s,
            'while',
            [s.test],
            [
              { label: 'yes', blocks: this.sequence(s.body) },
              { label: 'no', blocks: [] },
            ],
          ),
        ];
      case 'for':
        return [
          this.decision(
            s,
            'for',
            [s.iter],
            [
              { label: 'yes', blocks: this.sequence(s.body) },
              { label: 'no', blocks: [] },
            ],
          ),
        ];
    }
  }

  private decision(
    s: Stmt,
    construct: 'if' | 'while' | 'for',
    exprs: readonly (Expr | null)[],
    branches: Extract<FlowBlock, { kind: 'decision' }>['branches'],
  ): FlowBlock {
    return {
      id: this.id(),
      line: s.line,
      lines: { from: s.line, to: lastLine(s) },
      // `elif` too: the line as written, without its colon.
      text: shorten(this.headLine(s.line)),
      calls: this.calls(exprs),
      kind: 'decision',
      construct,
      loop: construct !== 'if',
      branches,
    };
  }

  private action(s: Stmt, exprs: readonly (Expr | null)[]): FlowBlock {
    return { ...this.base(s, exprs), kind: 'action' };
  }

  private base(s: Stmt, exprs: readonly (Expr | null)[]) {
    return {
      id: this.id(),
      line: s.line,
      lines: { from: s.line, to: s.endLine } satisfies LineRange,
      text: shorten(this.slice(s)),
      calls: this.calls(exprs),
    };
  }

  private id(): string {
    return `${this.chartName}:${this.next++}`;
  }

  /** A compound statement's first line as written, without its colon or a comment. */
  private headLine(line: number): string {
    const text = this.sourceLine(line)
      .replace(/\s+#.*$/, '')
      .trim();
    return text.replace(/:\s*$/, '').replace(/\s+/g, ' ');
  }

  /** The source text of a span, with runs of white space as one space. */
  private slice(span: LineRangeSpan): string {
    const parts: string[] = [];
    for (let l = span.line; l <= span.endLine; l++) {
      const text = this.sourceLine(l);
      const from = l === span.line ? span.column - 1 : 0;
      const to = l === span.endLine ? span.endColumn - 1 : text.length;
      parts.push(text.slice(from, to));
    }
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  /** The user functions called in these expressions, in order, each once. */
  private calls(exprs: readonly (Expr | null)[]): string[] {
    const found: string[] = [];
    const visit = (e: Expr): void => {
      switch (e.kind) {
        case 'call': {
          const name = this.resolve(e.func);
          if (name !== null && !found.includes(name)) found.push(name);
          visit(e.func);
          e.args.forEach(visit);
          e.keywords.forEach((k) => visit(k.value));
          return;
        }
        case 'list':
        case 'tuple':
          e.items.forEach(visit);
          return;
        case 'binary':
        case 'bool':
          visit(e.left);
          visit(e.right);
          return;
        case 'unary':
          visit(e.operand);
          return;
        case 'compare':
          visit(e.first);
          e.rest.forEach(visit);
          return;
        case 'ifexp':
          visit(e.test);
          visit(e.body);
          visit(e.orelse);
          return;
        case 'attr':
          visit(e.object);
          return;
        case 'index':
          visit(e.object);
          visit(e.index);
          return;
        case 'slice':
          visit(e.object);
          for (const part of [e.lower, e.upper, e.step]) if (part) visit(part);
          return;
        case 'fstr':
          for (const part of e.parts) if (typeof part !== 'string') visit(part.expr);
          return;
        case 'int':
        case 'float':
        case 'str':
        case 'bytes':
        case 'const':
        case 'name':
          return;
      }
    };
    for (const e of exprs) if (e) visit(e);
    return found;
  }
}

/** A span by its lines and columns. */
interface LineRangeSpan {
  readonly line: number;
  readonly column: number;
  readonly endLine: number;
  readonly endColumn: number;
}

/** The last line of a statement, its bodies included. */
function lastLine(s: Stmt): number {
  const inner = bodies(s).flatMap((b) => b.map(lastLine));
  return Math.max(
    s.endLine,
    ...inner,
    ...(s.kind === 'try' ? s.handlers.map((h) => h.endLine) : []),
  );
}
