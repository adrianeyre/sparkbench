import {
  compileProgram,
  lex,
  lexProgram,
  parse,
  type SourceFile,
  type Diagnostic,
  type Expr,
  type FunctionDecl,
  type Span,
  type Stmt,
} from '../mcu';
import type {
  CProgramFlow,
  DecisionConstruct,
  FlowBlock,
  FlowBranch,
  FlowChart,
  LineRange,
  ProgramFlow,
} from './types';
import { placeChart, sourceLines } from './files';
import { shorten } from './text';

/**
 * Builds the Flow chart of a C-subset Program (#189) from its syntax tree.
 * Only a Program that compiles gets a chart; otherwise the compile errors come
 * back, so the chart and the Problems list agree.
 */

export type FlowResult<F extends ProgramFlow = CProgramFlow> =
  | { readonly ok: true; readonly flow: F }
  | { readonly ok: false; readonly errors: readonly Diagnostic[] };

export function buildCFlow(source: string | readonly SourceFile[]): FlowResult {
  const compiled = compileProgram(source);
  if (!compiled.ok) return { ok: false, errors: compiled.errors };
  // It compiled, so it parses. A Program of several files is one program (#255), in Program lines.
  const files = typeof source === 'string' ? [{ name: 'main.cpp', text: source }] : source;
  const program = parse(files.length > 1 ? lexProgram(files) : lex(files[0]!.text));
  const decls = program.filter(
    (t): t is FunctionDecl & { body: NonNullable<FunctionDecl['body']> } =>
      t.kind === 'function' && t.body !== null,
  );
  const names = new Set(decls.map((d) => d.name));
  const builder = new Builder(sourceLines(files), names);
  const functions = new Map<string, FlowChart>();
  for (const decl of decls) functions.set(decl.name, placeChart(builder.chart(decl)));
  return {
    ok: true,
    flow: {
      language: 'c',
      setup: functions.get('setup')!,
      loop: functions.get('loop')!,
      functions,
    },
  };
}

class Builder {
  private chartName = '';
  private next = 0;

  constructor(
    private readonly sourceLine: (line: number) => string,
    private readonly userFunctions: ReadonlySet<string>,
  ) {}

  chart(decl: FunctionDecl & { body: NonNullable<FunctionDecl['body']> }): FlowChart {
    this.chartName = decl.name;
    this.next = 0;
    const headingEnd = decl.body.span;
    const heading = this.slice({
      line: decl.span.line,
      column: decl.span.column,
      endLine: headingEnd.line,
      endColumn: headingEnd.column,
    });
    return {
      name: decl.name,
      heading,
      lines: { from: decl.span.line, to: decl.endSpan.endLine },
      blocks: this.sequence(decl.body.body),
    };
  }

  private sequence(stmts: readonly Stmt[]): FlowBlock[] {
    return stmts.flatMap((s) => this.statement(s));
  }

  private statement(s: Stmt): FlowBlock[] {
    switch (s.kind) {
      case 'block':
        return this.sequence(s.body);
      case 'empty':
      case 'case':
      case 'default':
        return [];
      case 'var':
        return [
          this.action(
            s.span,
            s.declarators.flatMap((d) => [d.init, ...(d.initList ?? [])]),
          ),
        ];
      case 'expr':
        return [this.action(s.span, [s.expr])];
      case 'break':
      case 'continue':
        return [{ ...this.base(s.span, s.span, []), kind: 'jump', construct: s.kind }];
      case 'return':
        return [{ ...this.base(s.span, s.span, [s.value]), kind: 'jump', construct: 'return' }];
      case 'if': {
        const id = this.id();
        return [
          this.decision(
            id,
            'if',
            s,
            `if (${this.slice(s.test.span)})`,
            [s.test],
            [
              { label: 'yes', blocks: this.statement(s.then) },
              { label: 'no', blocks: s.otherwise ? this.statement(s.otherwise) : [] },
            ],
          ),
        ];
      }
      case 'while':
      case 'doWhile': {
        const id = this.id();
        const text =
          s.kind === 'while'
            ? `while (${this.slice(s.test.span)})`
            : `do … while (${this.slice(s.test.span)})`;
        return [
          this.decision(
            id,
            s.kind,
            s,
            text,
            [s.test],
            [
              { label: 'yes', blocks: this.statement(s.body) },
              { label: 'no', blocks: [] },
            ],
          ),
        ];
      }
      case 'for': {
        const id = this.id();
        const init =
          s.init?.kind === 'expr'
            ? [s.init.expr]
            : s.init?.kind === 'var'
              ? s.init.declarators.map((d) => d.init)
              : [];
        return [
          this.decision(
            id,
            'for',
            s,
            this.slice(s.span),
            [...init, s.test, s.update],
            [
              { label: 'yes', blocks: this.statement(s.body) },
              { label: 'no', blocks: [] },
            ],
          ),
        ];
      }
      case 'switch': {
        const id = this.id();
        return [
          this.decision(id, 'switch', s, this.slice(s.span), [s.test], this.switchBranches(s.body)),
        ];
      }
    }
  }

  /** A switch's flat body, split at its labels. Labels with nothing between them share a branch. */
  private switchBranches(body: readonly Stmt[]): FlowBranch[] {
    const branches: { label: 'case' | 'default'; values: string[]; stmts: Stmt[] }[] = [];
    let open: (typeof branches)[number] | null = null;
    for (const s of body) {
      if (s.kind === 'case' || s.kind === 'default') {
        if (open === null || open.stmts.length > 0) {
          open = { label: 'case', values: [], stmts: [] };
          branches.push(open);
        }
        if (s.kind === 'default') open.label = 'default';
        else open.values.push(this.slice(s.test.span));
        continue;
      }
      // Statements before the first label never run.
      open?.stmts.push(s);
    }
    return branches.map((b) => {
      const blocks = this.sequence(b.stmts);
      return b.label === 'default'
        ? { label: 'default', blocks }
        : { label: 'case', values: b.values, blocks };
    });
  }

  private decision(
    id: string,
    construct: DecisionConstruct,
    s: Stmt,
    text: string,
    exprs: readonly (Expr | null | undefined)[],
    branches: FlowBranch[],
  ): FlowBlock {
    return {
      id,
      line: s.span.line,
      lines: { from: s.span.line, to: lastLine(s) },
      text: shorten(text),
      calls: this.calls(exprs),
      kind: 'decision',
      construct,
      loop: construct !== 'if' && construct !== 'switch',
      branches,
    };
  }

  private action(span: Span, exprs: readonly (Expr | null | undefined)[]): FlowBlock {
    return { ...this.base(span, span, exprs), kind: 'action' };
  }

  private base(span: Span, textSpan: Span, exprs: readonly (Expr | null | undefined)[]) {
    return {
      id: this.id(),
      line: span.line,
      lines: { from: span.line, to: span.endLine } satisfies LineRange,
      text: shorten(this.slice(textSpan)),
      calls: this.calls(exprs),
    };
  }

  private id(): string {
    return `${this.chartName}:${this.next++}`;
  }

  /** The source text of a span, with runs of white space as one space. */
  private slice(span: Span): string {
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
  private calls(exprs: readonly (Expr | null | undefined)[]): string[] {
    const found: string[] = [];
    const visit = (e: Expr): void => {
      switch (e.kind) {
        case 'call':
          if (
            e.callee.kind === 'name' &&
            this.userFunctions.has(e.callee.name) &&
            !found.includes(e.callee.name)
          ) {
            found.push(e.callee.name);
          }
          visit(e.callee);
          e.args.forEach(visit);
          return;
        case 'index':
          visit(e.array);
          visit(e.index);
          return;
        case 'unary':
        case 'cast':
        case 'sizeofExpr':
          visit(e.operand);
          return;
        case 'update':
          visit(e.target);
          return;
        case 'binary':
        case 'comma':
          visit(e.left);
          visit(e.right);
          return;
        case 'assign':
          visit(e.target);
          visit(e.value);
          return;
        case 'conditional':
          visit(e.test);
          visit(e.then);
          visit(e.otherwise);
          return;
        case 'number':
        case 'string':
        case 'name':
        case 'member':
        case 'sizeofType':
          return;
      }
    };
    for (const e of exprs) if (e) visit(e);
    return found;
  }
}

/** The last line of a statement, bodies and their closing braces included. */
function lastLine(s: Stmt): number {
  switch (s.kind) {
    case 'if':
      return Math.max(s.span.endLine, lastLine(s.then), s.otherwise ? lastLine(s.otherwise) : 0);
    case 'while':
    case 'doWhile':
    case 'for':
      return Math.max(s.span.endLine, lastLine(s.body));
    case 'switch':
      return Math.max(s.span.endLine, ...s.body.map(lastLine));
    case 'block':
      return Math.max(s.span.endLine, ...s.body.map(lastLine));
    default:
      return s.span.endLine;
  }
}
