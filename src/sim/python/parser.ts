import { fail, joinSpans, unsupported, type Span } from '../mcu/diagnostics';
import type { BinaryOp, CompareOp, Expr, FPart, Handler, Module, Param, Stmt } from './ast';
import { decodeEscapes, tokenize, type Token } from './lexer';

/**
 * Python subset parser (ADR-0061): tokens → syntax tree, by recursive descent.
 * It stops at the first error. Features outside the subset (classes,
 * generators, `async`, `lambda`, dictionaries, comprehensions …) are
 * `unsupported` diagnostics that name the feature and its line.
 */

/** Deepest nesting of blocks and brackets, so hostile input can't overflow the stack. */
export const MAX_DEPTH = 100;

const AUGMENTED: Readonly<Record<string, BinaryOp>> = {
  '+=': '+',
  '-=': '-',
  '*=': '*',
  '/=': '/',
  '//=': '//',
  '%=': '%',
  '**=': '**',
  '<<=': '<<',
  '>>=': '>>',
  '&=': '&',
  '|=': '|',
  '^=': '^',
};

const describe = (t: Token): string =>
  t.kind === 'newline'
    ? 'end of line'
    : t.kind === 'eof'
      ? 'end of program'
      : t.kind === 'indent'
        ? 'indent'
        : t.kind === 'dedent'
          ? 'dedent'
          : t.kind === 'string' || t.kind === 'fstring' || t.kind === 'bytes'
            ? 'string'
            : t.text;

class Parser {
  private pos = 0;
  private depth = 0;
  private loops = 0;
  private functions = 0;
  readonly imports = new Set<string>();

  constructor(private readonly tokens: readonly Token[]) {}

  // ---- tokens --------------------------------------------------------------

  private get t(): Token {
    return this.tokens[this.pos]!;
  }

  private peek(offset = 1): Token {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)]!;
  }

  private next(): Token {
    const t = this.t;
    if (this.pos < this.tokens.length - 1) this.pos++;
    return t;
  }

  private is(text: string): boolean {
    const t = this.t;
    return (t.kind === 'op' || t.kind === 'keyword') && t.text === text;
  }

  private accept(text: string): boolean {
    if (!this.is(text)) return false;
    this.next();
    return true;
  }

  private expect(text: string): Token {
    if (!this.is(text)) this.syntax(text);
    return this.next();
  }

  private syntax(expected: string): never {
    return fail('syntax', this.t, { expected, found: describe(this.t) });
  }

  private name(): Token {
    if (this.t.kind !== 'name') this.syntax('a name');
    return this.next();
  }

  private enter(span: Span): void {
    this.depth++;
    if (this.depth > MAX_DEPTH) fail('tooDeep', span, { max: MAX_DEPTH });
  }

  private leave(): void {
    this.depth--;
  }

  private span(start: Span): Span {
    const end = this.tokens[Math.max(0, this.pos - 1)]!;
    return joinSpans(start, end);
  }

  // ---- statements ----------------------------------------------------------

  module(): Module {
    const body: Stmt[] = [];
    while (this.t.kind !== 'eof') {
      if (this.t.kind === 'newline') {
        this.next();
        continue;
      }
      if (this.t.kind === 'indent') fail('indentation', this.t);
      body.push(...this.statement());
    }
    return { body, imports: [...this.imports] };
  }

  private block(): Stmt[] {
    this.expect(':');
    if (this.t.kind !== 'newline') return this.simpleLine();
    this.next();
    const indent: Token = this.t;
    if (indent.kind !== 'indent') fail('indentation', indent);
    this.next();
    const body: Stmt[] = [];
    this.enter(this.t);
    const kind = (): string => this.t.kind;
    while (kind() !== 'dedent' && kind() !== 'eof') body.push(...this.statement());
    this.leave();
    if (kind() === 'dedent') this.next();
    return body;
  }

  private statement(): Stmt[] {
    const t = this.t;
    if (t.kind === 'keyword') {
      switch (t.text) {
        case 'if':
          return [this.ifStatement()];
        case 'while':
          return [this.whileStatement()];
        case 'for':
          return [this.forStatement()];
        case 'def':
          return [this.def()];
        case 'try':
          return [this.tryStatement()];
        case 'class':
          return unsupported('userClass', t);
        case 'with':
          return [this.withStatement()];
        case 'async':
          return unsupported('async', t);
      }
    }
    if (t.kind === 'op' && t.text === '@') unsupported('decorator', t);
    return this.simpleLine();
  }

  /** Simple statements separated by `;`, ending the line. */
  private simpleLine(): Stmt[] {
    const out: Stmt[] = [this.simple()];
    while (this.accept(';')) {
      if (this.t.kind === 'newline') break;
      out.push(this.simple());
    }
    if (this.t.kind !== 'newline' && this.t.kind !== 'eof') this.syntax('end of line');
    if (this.t.kind === 'newline') this.next();
    return out;
  }

  private simple(): Stmt {
    const start = this.t;
    if (start.kind === 'keyword') {
      switch (start.text) {
        case 'pass':
          this.next();
          return { kind: 'pass', ...this.span(start) };
        case 'break':
          this.next();
          if (this.loops === 0) fail('breakOutsideLoop', start);
          return { kind: 'break', ...this.span(start) };
        case 'continue':
          this.next();
          if (this.loops === 0) fail('continueOutsideLoop', start);
          return { kind: 'continue', ...this.span(start) };
        case 'return': {
          this.next();
          if (this.functions === 0) fail('returnOutsideFunction', start);
          const value = this.endOfSimple() ? null : this.testList();
          return { kind: 'return', value, ...this.span(start) };
        }
        case 'global': {
          this.next();
          const names = [this.name().text];
          while (this.accept(',')) names.push(this.name().text);
          return { kind: 'global', names, ...this.span(start) };
        }
        case 'nonlocal':
          return unsupported('nonlocal', start);
        case 'del':
          return unsupported('del', start);
        case 'yield':
          return unsupported('generator', start);
        case 'raise': {
          this.next();
          const exception = this.endOfSimple() ? null : this.test();
          if (this.is('from')) this.syntax('end of line');
          return { kind: 'raise', exception, ...this.span(start) };
        }
        case 'import':
          return this.importStatement();
        case 'from':
          return this.fromStatement();
        case 'assert': {
          this.next();
          const test = this.test();
          const message = this.accept(',') ? this.test() : null;
          return { kind: 'assert', test, message, ...this.span(start) };
        }
      }
    }
    const first = this.testList();
    const augmented = this.t.kind === 'op' ? AUGMENTED[this.t.text] : undefined;
    if (augmented) {
      this.next();
      this.checkTarget(first, false);
      const value = this.testList();
      return { kind: 'augassign', target: first, op: augmented, value, ...this.span(start) };
    }
    if (this.is('=')) {
      const targets = [first];
      let value = first;
      while (this.accept('=')) {
        value = this.testList();
        targets.push(value);
      }
      targets.pop();
      for (const target of targets) this.checkTarget(target, true);
      return { kind: 'assign', targets, value, ...this.span(start) };
    }
    if (this.is(':')) this.syntax('end of line');
    return { kind: 'expr', expr: first, ...this.span(start) };
  }

  private endOfSimple(): boolean {
    return this.t.kind === 'newline' || this.t.kind === 'eof' || this.is(';');
  }

  private checkTarget(e: Expr, multiple: boolean): void {
    if (e.kind === 'name' || e.kind === 'attr' || e.kind === 'index') return;
    if (multiple && (e.kind === 'tuple' || e.kind === 'list')) {
      for (const item of e.items) this.checkTarget(item, false);
      return;
    }
    fail('notAssignable', e);
  }

  private dotted(): string {
    let name = this.name().text;
    while (this.accept('.')) name += `.${this.name().text}`;
    return name;
  }

  private importStatement(): Stmt {
    const start = this.next();
    const names: { module: string; alias: string | null }[] = [];
    do {
      const module = this.dotted();
      const alias = this.accept('as') ? this.name().text : null;
      this.imports.add(module);
      names.push({ module, alias });
    } while (this.accept(','));
    return { kind: 'import', names, ...this.span(start) };
  }

  private fromStatement(): Stmt {
    const start = this.next();
    if (this.is('.')) this.syntax('a module name');
    const module = this.dotted();
    this.imports.add(module);
    this.expect('import');
    // #279: `from microbit import *` brings in every public name, as on a micro:bit.
    if (this.accept('*'))
      return { kind: 'from', module, names: [{ name: '*', alias: null }], ...this.span(start) };
    const paren = this.accept('(');
    const names: { name: string; alias: string | null }[] = [];
    do {
      if (paren && this.is(')')) break;
      const name = this.name().text;
      names.push({ name, alias: this.accept('as') ? this.name().text : null });
    } while (this.accept(','));
    if (paren) this.expect(')');
    return { kind: 'from', module, names, ...this.span(start) };
  }

  private ifStatement(): Stmt {
    const start = this.next();
    this.enter(start);
    const test = this.namedTest();
    const body = this.block();
    let orelse: Stmt[] = [];
    if (this.is('elif')) orelse = [this.ifStatement()];
    else if (this.accept('else')) orelse = this.block();
    this.leave();
    return { kind: 'if', test, body, orelse, ...joinSpans(start, start) };
  }

  /** A loop body, with `else:` after it reported as unsupported. */
  private loopBody(): Stmt[] {
    this.loops++;
    const saved = this.loops;
    const body = this.block();
    this.loops = saved - 1;
    if (this.is('else')) unsupported('loopElse', this.t);
    return body;
  }

  private whileStatement(): Stmt {
    const start = this.next();
    this.enter(start);
    const test = this.namedTest();
    const body = this.loopBody();
    this.leave();
    return { kind: 'while', test, body, ...joinSpans(start, start) };
  }

  private forStatement(): Stmt {
    const start = this.next();
    this.enter(start);
    const target = this.targetList();
    this.checkTarget(target, true);
    this.expect('in');
    const iter = this.testList();
    const body = this.loopBody();
    this.leave();
    return { kind: 'for', target, iter, body, ...joinSpans(start, start) };
  }

  /** A `for` target: names (or attributes) separated by commas, stopping at `in`. */
  private targetList(): Expr {
    const start = this.t;
    const first = this.bitOr();
    if (!this.is(',')) return first;
    const items = [first];
    while (this.accept(',')) {
      if (this.is('in')) break;
      items.push(this.bitOr());
    }
    return { kind: 'tuple', items, ...this.span(start) };
  }

  /** `with a as x, b:` — the context managers built-in objects provide (`__enter__`/`__exit__`). */
  private withStatement(): Stmt {
    const start = this.next();
    this.enter(start);
    const items: { context: Expr; target: Expr | null }[] = [];
    do {
      const context = this.test();
      let target: Expr | null = null;
      if (this.accept('as')) {
        target = this.bitOr();
        this.checkTarget(target, false);
      }
      items.push({ context, target });
    } while (this.accept(','));
    const body = this.block();
    this.leave();
    return { kind: 'with', items, body, ...joinSpans(start, start) };
  }

  private def(): Stmt {
    const start = this.next();
    this.enter(start);
    const name = this.name().text;
    this.expect('(');
    const params: Param[] = [];
    while (!this.is(')')) {
      if (this.is('*') || this.is('**') || this.is('/')) unsupported('star', this.t);
      const p = this.name().text;
      if (params.some((q) => q.name === p)) fail('duplicateName', this.peek(-1), { name: p });
      if (this.accept(':')) this.test();
      const value = this.accept('=') ? this.test() : null;
      if (value === null && params.some((q) => q.default !== null)) this.syntax('a default value');
      params.push({ name: p, default: value });
      if (!this.accept(',')) break;
    }
    this.expect(')');
    if (this.accept('->')) this.test();
    const outerLoops = this.loops;
    this.loops = 0;
    this.functions++;
    const body = this.block();
    this.functions--;
    this.loops = outerLoops;
    this.leave();
    const assigned = new Set<string>(params.map((p) => p.name));
    const globals = new Set<string>();
    collectNames(body, assigned, globals);
    for (const g of globals) assigned.delete(g);
    return { kind: 'def', name, params, body, locals: assigned, ...joinSpans(start, start) };
  }

  private tryStatement(): Stmt {
    const start = this.next();
    this.enter(start);
    const body = this.block();
    const handlers: Handler[] = [];
    while (this.is('except')) {
      const at = this.next();
      let type: Expr | null = null;
      let name: string | null = null;
      if (!this.is(':')) {
        type = this.test();
        if (this.accept(',')) this.syntax(':');
        if (this.accept('as')) name = this.name().text;
      }
      handlers.push({ type, name, body: this.block(), ...joinSpans(at, at) });
    }
    const orelse = handlers.length > 0 && this.accept('else') ? this.block() : [];
    const fin = this.accept('finally') ? this.block() : [];
    if (handlers.length === 0 && fin.length === 0) this.syntax('except');
    this.leave();
    return { kind: 'try', body, handlers, orelse, finally: fin, ...joinSpans(start, start) };
  }

  // ---- expressions ---------------------------------------------------------

  /** `a, b` (a tuple) or a single expression. */
  private testList(): Expr {
    const start = this.t;
    const first = this.test();
    if (!this.is(',')) return first;
    const items = [first];
    while (this.accept(',')) {
      if (this.endOfSimple() || this.is('=') || this.is(')') || this.t.text in AUGMENTED) break;
      items.push(this.test());
    }
    return { kind: 'tuple', items, ...this.span(start) };
  }

  /** A condition, where `:=` is reported as unsupported. */
  private namedTest(): Expr {
    const e = this.test();
    if (this.is(':=')) unsupported('walrus', this.t);
    return e;
  }

  test(): Expr {
    const start = this.t;
    if (this.is('lambda')) unsupported('lambda', start);
    if (this.is('yield')) unsupported('generator', start);
    this.enter(start);
    const body = this.orTest();
    let out = body;
    if (this.accept('if')) {
      const test = this.orTest();
      this.expect('else');
      const orelse = this.test();
      out = { kind: 'ifexp', test, body, orelse, ...this.span(start) };
    }
    if (this.is(':=')) unsupported('walrus', this.t);
    this.leave();
    return out;
  }

  private orTest(): Expr {
    const start = this.t;
    let left = this.andTest();
    while (this.accept('or'))
      left = { kind: 'bool', op: 'or', left, right: this.andTest(), ...this.span(start) };
    return left;
  }

  private andTest(): Expr {
    const start = this.t;
    let left = this.notTest();
    while (this.accept('and'))
      left = { kind: 'bool', op: 'and', left, right: this.notTest(), ...this.span(start) };
    return left;
  }

  private notTest(): Expr {
    const start = this.t;
    if (this.accept('not')) {
      this.enter(start);
      const operand = this.notTest();
      this.leave();
      return { kind: 'unary', op: 'not', operand, ...this.span(start) };
    }
    return this.comparison();
  }

  private compareOp(): CompareOp | null {
    const t = this.t;
    if (t.kind === 'op' && ['<', '>', '<=', '>=', '==', '!='].includes(t.text)) {
      this.next();
      return t.text as CompareOp;
    }
    if (this.is('in')) {
      this.next();
      return 'in';
    }
    if (this.is('not') && this.peek().kind === 'keyword' && this.peek().text === 'in') {
      this.next();
      this.next();
      return 'not in';
    }
    if (this.is('is')) {
      this.next();
      return this.accept('not') ? 'is not' : 'is';
    }
    return null;
  }

  private comparison(): Expr {
    const start = this.t;
    const first = this.bitOr();
    const ops: CompareOp[] = [];
    const rest: Expr[] = [];
    for (let op = this.compareOp(); op !== null; op = this.compareOp()) {
      ops.push(op);
      rest.push(this.bitOr());
    }
    if (ops.length === 0) return first;
    return { kind: 'compare', first, ops, rest, ...this.span(start) };
  }

  private binaryLevel(ops: readonly string[], next: () => Expr): Expr {
    const start = this.t;
    let left = next();
    while (this.t.kind === 'op' && ops.includes(this.t.text)) {
      const op = this.next().text as BinaryOp;
      left = { kind: 'binary', op, left, right: next(), ...this.span(start) };
    }
    return left;
  }

  private bitOr = (): Expr => this.binaryLevel(['|'], this.bitXor);
  private bitXor = (): Expr => this.binaryLevel(['^'], this.bitAnd);
  private bitAnd = (): Expr => this.binaryLevel(['&'], this.shift);
  private shift = (): Expr => this.binaryLevel(['<<', '>>'], this.arith);
  private arith = (): Expr => this.binaryLevel(['+', '-'], this.term);
  private term = (): Expr => this.binaryLevel(['*', '/', '//', '%'], this.factor);

  private factor = (): Expr => {
    const start = this.t;
    if (start.kind === 'op' && (start.text === '-' || start.text === '+' || start.text === '~')) {
      this.next();
      this.enter(start);
      const operand = this.factor();
      this.leave();
      // Fold a negative number literal, so -9223372036854775808 is one int.
      if (start.text === '-' && operand.kind === 'int')
        return { kind: 'int', value: -operand.value, ...this.span(start) };
      if (start.text === '-' && operand.kind === 'float')
        return { kind: 'float', value: -operand.value, ...this.span(start) };
      return { kind: 'unary', op: start.text, operand, ...this.span(start) };
    }
    return this.power();
  };

  private power(): Expr {
    const start = this.t;
    if (this.is('await')) unsupported('async', start);
    const base = this.primary();
    if (this.accept('**')) {
      this.enter(start);
      const exponent = this.factor();
      this.leave();
      return { kind: 'binary', op: '**', left: base, right: exponent, ...this.span(start) };
    }
    return base;
  }

  private primary(): Expr {
    const start = this.t;
    let e = this.atom();
    for (;;) {
      if (this.accept('(')) {
        const args: Expr[] = [];
        const keywords: { name: string; value: Expr }[] = [];
        while (!this.is(')')) {
          if (this.is('*') || this.is('**')) unsupported('star', this.t);
          if (this.t.kind === 'name' && this.peek().kind === 'op' && this.peek().text === '=') {
            const name = this.next().text;
            this.next();
            keywords.push({ name, value: this.test() });
          } else {
            if (keywords.length > 0) this.syntax('a keyword argument');
            args.push(this.test());
            if (this.is('for')) unsupported('comprehension', this.t);
          }
          if (!this.accept(',')) break;
        }
        this.expect(')');
        e = { kind: 'call', func: e, args, keywords, ...this.span(start) };
      } else if (this.accept('[')) {
        e = this.subscript(e, start);
      } else if (this.accept('.')) {
        const name = this.name().text;
        e = { kind: 'attr', object: e, name, ...this.span(start) };
      } else return e;
    }
  }

  private subscript(object: Expr, start: Span): Expr {
    const part = (): Expr | null => (this.is(':') || this.is(']') ? null : this.test());
    const lower = part();
    if (!this.accept(':')) {
      if (lower === null) this.syntax('an index');
      // #281 body, temperature and air sensors: `sensor[row, col]` indexes with a tuple.
      if (this.is(',')) {
        const items: Expr[] = [lower!];
        while (this.accept(',') && !this.is(']')) items.push(this.test());
        this.expect(']');
        const index: Expr = { kind: 'tuple', items, ...this.span(start) };
        return { kind: 'index', object, index, ...this.span(start) };
      }
      this.expect(']');
      return { kind: 'index', object, index: lower, ...this.span(start) };
    }
    const upper = part();
    const step = this.accept(':') ? part() : null;
    this.expect(']');
    return { kind: 'slice', object, lower, upper, step, ...this.span(start) };
  }

  private atom(): Expr {
    const t = this.t;
    switch (t.kind) {
      case 'int':
        this.next();
        return { kind: 'int', value: t.int!, ...joinSpans(t, t) };
      case 'float':
        this.next();
        return { kind: 'float', value: t.float!, ...joinSpans(t, t) };
      case 'name':
        this.next();
        return { kind: 'name', name: t.text, ...joinSpans(t, t) };
      case 'string':
      case 'fstring':
      case 'bytes':
        return this.strings();
      case 'keyword':
        if (t.text === 'True' || t.text === 'False' || t.text === 'None') {
          this.next();
          return {
            kind: 'const',
            value: t.text === 'None' ? null : t.text === 'True',
            ...joinSpans(t, t),
          };
        }
        if (t.text === 'lambda') unsupported('lambda', t);
        if (t.text === 'yield') unsupported('generator', t);
        if (t.text === 'await' || t.text === 'async') unsupported('async', t);
        return this.syntax('a value');
      case 'op':
        if (t.text === '(') return this.parenthesised();
        if (t.text === '[') return this.listDisplay();
        if (t.text === '{') unsupported('dict', t);
        return this.syntax('a value');
      default:
        return this.syntax('a value');
    }
  }

  private parenthesised(): Expr {
    const start = this.next();
    this.enter(start);
    if (this.accept(')')) {
      this.leave();
      return { kind: 'tuple', items: [], ...this.span(start) };
    }
    const first = this.test();
    if (this.is('for')) unsupported('comprehension', this.t);
    if (this.accept(')')) {
      this.leave();
      return first;
    }
    const items = [first];
    while (this.accept(',')) {
      if (this.is(')')) break;
      items.push(this.test());
    }
    this.expect(')');
    this.leave();
    return { kind: 'tuple', items, ...this.span(start) };
  }

  private listDisplay(): Expr {
    const start = this.next();
    this.enter(start);
    const items: Expr[] = [];
    while (!this.is(']')) {
      if (this.is('*')) unsupported('star', this.t);
      items.push(this.test());
      if (this.is('for')) unsupported('comprehension', this.t);
      if (!this.accept(',')) break;
    }
    this.expect(']');
    this.leave();
    return { kind: 'list', items, ...this.span(start) };
  }

  /** Adjacent string literals join, as in Python; bytes can't join text. */
  private strings(): Expr {
    const start = this.t;
    const parts: (string | FPart)[] = [];
    let bytes: boolean | null = null;
    while (this.t.kind === 'string' || this.t.kind === 'fstring' || this.t.kind === 'bytes') {
      const t = this.next();
      const isBytes = t.kind === 'bytes';
      if (bytes !== null && bytes !== isBytes)
        fail('syntax', t, { expected: isBytes ? 'string' : 'bytes', found: 'string' });
      bytes = isBytes;
      if (t.kind === 'fstring') parts.push(...this.fstring(t));
      else parts.push(t.text);
    }
    const span = this.span(start);
    if (bytes) return { kind: 'bytes', value: parts.join(''), ...span };
    if (parts.every((p) => typeof p === 'string'))
      return { kind: 'str', value: parts.join(''), ...span };
    return { kind: 'fstr', parts, ...span };
  }

  /** Splits an f-string body into literal text and `{expression!conversion:spec}` fields. */
  private fstring(t: Token): (string | FPart)[] {
    const body = t.text;
    const parts: (string | FPart)[] = [];
    let literal = '';
    let i = 0;
    while (i < body.length) {
      const c = body[i]!;
      if (c === '{' && body[i + 1] === '{') {
        literal += '{';
        i += 2;
        continue;
      }
      if (c === '}' && body[i + 1] === '}') {
        literal += '}';
        i += 2;
        continue;
      }
      if (c === '}') fail('syntax', t, { expected: '}}', found: '}' });
      if (c !== '{') {
        literal += c;
        i++;
        continue;
      }
      if (literal) parts.push(decodeEscapes(literal));
      literal = '';
      const end = fieldEnd(body, i + 1);
      if (end < 0) fail('syntax', t, { expected: '}', found: 'end of string' });
      const field = body.slice(i + 1, end);
      parts.push(this.field(field, t));
      i = end + 1;
    }
    if (literal) parts.push(decodeEscapes(literal));
    return parts;
  }

  private field(text: string, t: Token): FPart {
    // Split off `!r` / `!s` and `:spec` at bracket depth 0, outside quotes.
    let depth = 0;
    let quote: string | null = null;
    let cut = text.length;
    for (let i = 0; i < text.length; i++) {
      const c = text[i]!;
      if (quote) {
        if (c === quote) quote = null;
        continue;
      }
      if (c === '"' || c === "'") quote = c;
      else if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) depth--;
      else if (depth === 0 && (c === ':' || (c === '!' && text[i + 1] !== '='))) {
        cut = i;
        break;
      }
    }
    let rest = text.slice(cut);
    const source = text.slice(0, cut);
    let conversion: 'r' | 's' | undefined;
    if (rest.startsWith('!')) {
      const kind = rest[1];
      if (kind !== 'r' && kind !== 's')
        fail('syntax', t, { expected: '!r', found: `!${kind ?? ''}` });
      conversion = kind;
      rest = rest.slice(2);
    }
    if (source.trim() === '') fail('syntax', t, { expected: 'a value', found: '}' });
    const expr = parseFieldExpression(source, t, this.depth);
    let spec: Expr | undefined;
    if (rest.startsWith(':')) {
      const specText = rest.slice(1);
      const specToken: Token = { ...t, kind: 'fstring', text: specText };
      const specParts = this.fstring(specToken);
      spec = { kind: 'fstr', parts: specParts, ...joinSpans(t, t) };
    } else if (rest !== '') fail('syntax', t, { expected: '}', found: rest });
    return { expr, ...(conversion && { conversion }), ...(spec && { spec }) };
  }
}

/** Index of the `}` closing a field that starts at `from`, or −1. */
function fieldEnd(body: string, from: number): number {
  let depth = 0;
  let quote: string | null = null;
  for (let i = from; i < body.length; i++) {
    const c = body[i]!;
    if (quote) {
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '{' || c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === '}') {
      if (depth === 0) return i;
      depth--;
    }
  }
  return -1;
}

/** Parses the expression inside an f-string field, with positions on the f-string's line. */
function parseFieldExpression(source: string, t: Token, depth: number): Expr {
  if (depth > MAX_DEPTH) fail('tooDeep', t, { max: MAX_DEPTH });
  let tokens: Token[];
  try {
    tokens = tokenize(`(${source.replace(/\n/g, ' ')})`);
  } catch {
    return fail('syntax', t, { expected: 'a value', found: source });
  }
  const placed = tokens.map((k) => ({
    ...k,
    line: t.line,
    column: t.column,
    endLine: t.endLine,
    endColumn: t.endColumn,
  }));
  const parser = new Parser(placed);
  const expr = parser.test();
  return expr;
}

/** Names a function body assigns (its locals), and those it declares `global`. */
function collectNames(body: readonly Stmt[], assigned: Set<string>, globals: Set<string>): void {
  const target = (e: Expr) => {
    if (e.kind === 'name') assigned.add(e.name);
    else if (e.kind === 'tuple' || e.kind === 'list') e.items.forEach(target);
  };
  for (const s of body) {
    switch (s.kind) {
      case 'assign':
        s.targets.forEach(target);
        break;
      case 'augassign':
        target(s.target);
        break;
      case 'for':
        target(s.target);
        collectNames(s.body, assigned, globals);
        break;
      case 'while':
        collectNames(s.body, assigned, globals);
        break;
      case 'with':
        for (const item of s.items) if (item.target) target(item.target);
        collectNames(s.body, assigned, globals);
        break;
      case 'if':
        collectNames(s.body, assigned, globals);
        collectNames(s.orelse, assigned, globals);
        break;
      case 'try':
        collectNames(s.body, assigned, globals);
        for (const h of s.handlers) {
          if (h.name) assigned.add(h.name);
          collectNames(h.body, assigned, globals);
        }
        collectNames(s.orelse, assigned, globals);
        collectNames(s.finally, assigned, globals);
        break;
      case 'def':
        assigned.add(s.name);
        break;
      case 'global':
        s.names.forEach((n) => globals.add(n));
        break;
      case 'import':
        for (const n of s.names) assigned.add(n.alias ?? n.module.split('.')[0]!);
        break;
      case 'from':
        for (const n of s.names) assigned.add(n.alias ?? n.name);
        break;
    }
  }
}

/** `lineBase` is added to every line: a Program line, for a file of a Program (ADR-0083). */
export function parse(source: string, lineBase = 0): Module {
  return new Parser(tokenize(source, lineBase)).module();
}
