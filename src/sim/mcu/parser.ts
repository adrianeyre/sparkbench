import {
  LIBRARY_PANELS,
  LIBRARY_SCOPES,
  LIBRARY_TYPES,
  LIBRARY_VALUE_CLASSES,
  LIBRARY_ARRAY_TYPES,
  isLibraryClass,
} from './libraries';
import type {
  AssignOp,
  BinaryOp,
  Block,
  Declarator,
  Expr,
  FunctionDecl,
  Param,
  Stmt,
  TopLevel,
  TypeSpec,
  VarDecl,
} from './ast';
import { fail, joinSpans, unsupported, type Span } from './diagnostics';
import type { Token } from './lexer';
import type { Scalar, ValueType } from './types';

/**
 * A recursive-descent parser for the C subset. It stops at the first syntax
 * error. In `syntax` diagnostics, `expected` and `found` are token texts
 * (e.g. ';'); categories are written in angle brackets: '<expression>',
 * '<name>', '<type>', '<statement>', '<end of file>'.
 */

/** Deepest nesting of statements and expressions; deeper code gives a `tooDeep` diagnostic. */
export const MAX_DEPTH = 200;

const QUALIFIERS = new Set(['const', 'static', 'volatile', 'inline', 'register', 'extern']);
const MODIFIERS = new Set(['signed', 'unsigned', 'short', 'long']);
/** Single-word types (and those that combine with modifiers: int, char, double). */
const BASE_TYPES: Record<string, ValueType> = {
  void: 'void',
  bool: 'bool',
  boolean: 'bool',
  byte: 'byte',
  char: 'char',
  int: 'int',
  float: 'float',
  double: 'float',
  word: 'uint',
  size_t: 'uint',
  uint8_t: 'byte',
  int8_t: 'char',
  uint16_t: 'uint',
  int16_t: 'int',
  uint32_t: 'ulong',
  int32_t: 'long',
  String: 'String',
  // Library value types (#221): `CRGB leds[8];` is an array of packed colours.
  ...LIBRARY_TYPES,
  // Library array types (#238): `DeviceAddress probe;` is 8 bytes.
  ...Object.fromEntries(Object.keys(LIBRARY_ARRAY_TYPES).map((k) => [k, 'byte' as const])),
};
const UNSUPPORTED_TYPE_WORDS = {
  struct: 'struct',
  class: 'class',
  union: 'union',
  enum: 'enum',
  typedef: 'typedef',
  template: 'template',
  uint64_t: 'longLong',
  int64_t: 'longLong',
} as const;
/** Types usable as function-style casts: `int(x)`, `float(x)`. */
const FUNCTION_CASTS = new Set([
  'bool',
  'boolean',
  'byte',
  'char',
  'int',
  'long',
  'float',
  'double',
  'word',
  'unsigned',
]);
const KEYWORDS = new Set([
  ...QUALIFIERS,
  ...MODIFIERS,
  ...Object.keys(BASE_TYPES),
  ...Object.keys(UNSUPPORTED_TYPE_WORDS),
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'goto',
  'sizeof',
  'true',
  'false',
  'new',
  'delete',
]);

const BINARY_PRECEDENCE: Partial<Record<string, number>> = {
  '||': 1,
  '&&': 2,
  '|': 3,
  '^': 4,
  '&': 5,
  '==': 6,
  '!=': 6,
  '<': 7,
  '>': 7,
  '<=': 7,
  '>=': 7,
  '<<': 8,
  '>>': 8,
  '+': 9,
  '-': 9,
  '*': 10,
  '/': 10,
  '%': 10,
};
const ASSIGN_OPS = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']);

export function parse(tokens: readonly Token[]): TopLevel[] {
  let pos = 0;
  let depth = 0;

  const peek = (k = 0): Token => tokens[Math.min(pos + k, tokens.length - 1)] as Token;
  const take = (): Token => {
    const t = peek();
    if (t.kind !== 'eof') pos++;
    return t;
  };
  const is = (text: string, k = 0): boolean => {
    const t = peek(k);
    return (t.kind === 'punct' || t.kind === 'ident') && t.text === text;
  };
  const accept = (text: string): boolean => {
    if (is(text)) {
      pos++;
      return true;
    }
    return false;
  };
  const expect = (text: string): Token => {
    if (!is(text)) fail('syntax', peek(), { expected: text, found: peek().text });
    return take();
  };
  const lastSpan = (): Span => tokens[Math.max(0, pos - 1)] as Token;
  const from = (start: Span): Span => joinSpans(start, lastSpan());

  function enter(at: Span): void {
    if (++depth > MAX_DEPTH) fail('tooDeep', at, { max: MAX_DEPTH });
  }

  function expectName(): Token {
    const t = peek();
    if (t.kind !== 'ident' || KEYWORDS.has(t.text)) {
      fail('syntax', t, { expected: '<name>', found: t.text });
    }
    return take();
  }

  /** A Built-in library class word starting a declaration (`Servo s;`). */
  function isClassWord(k: number): boolean {
    const t = peek(k);
    if (t.kind !== 'ident' || !isLibraryClass(t.text)) return false;
    // #281: a class inside a class, `PMS::DATA data;`.
    if (nestedClass(k) !== null) return peek(k + 3).kind === 'ident';
    return peek(templateEnd(k + 1)).kind === 'ident';
  }

  /** `PMS::DATA` (#281): a library class named inside another, as one class word; or null. */
  function nestedClass(k: number): string | null {
    const t = peek(k);
    if (t.kind !== 'ident' || !is('::', k + 1) || peek(k + 2).kind !== 'ident') return null;
    const name = `${t.text}::${peek(k + 2).text}`;
    return isLibraryClass(name) ? name : null;
  }

  /**
   * A type a library names in its class's scope (#241): `MFRC522::MIFARE_Key`
   * (a library class) or `MFRC522::StatusCode` (a library value type), or null.
   */
  function scopedWord(k: number): string | null {
    const a = peek(k);
    if (a.kind !== 'ident' || peek(k + 1).text !== '::' || peek(k + 2).kind !== 'ident')
      return null;
    const name = `${a.text}::${peek(k + 2).text}`;
    return isLibraryClass(name) || Object.hasOwn(LIBRARY_TYPES, name) ? name : null;
  }

  /**
   * Past a library class's template arguments (`GxEPD2_BW<GxEPD2_290_T94, …>`),
   * which say only which panel it drives, so the subset passes over them (#231).
   */
  function templateEnd(k: number): number {
    if (peek(k).text !== '<') return k;
    let depth = 0;
    for (let i = k; ; i++) {
      const t = peek(i);
      if (t.kind === 'eof' || t.text === ';' || t.text === '{') return k;
      if (t.text === '<') depth++;
      else if (t.text === '>') depth--;
      else if (t.text === '>>') depth -= 2;
      if (depth <= 0) return i + 1;
    }
  }

  function isTypeStart(k = 0): boolean {
    const t = peek(k);
    if (t.kind !== 'ident') return false;
    return (
      QUALIFIERS.has(t.text) ||
      MODIFIERS.has(t.text) ||
      Object.hasOwn(BASE_TYPES, t.text) ||
      Object.hasOwn(UNSUPPORTED_TYPE_WORDS, t.text) ||
      isClassWord(k) ||
      (scopedWord(k) !== null && peek(k + 3).kind === 'ident')
    );
  }

  /** Parses qualifiers and type words, e.g. `const unsigned long`. */
  function parseTypeSpec(): TypeSpec {
    const start = peek();
    let isConst = false;
    let isStatic = false;
    let base: { word: string; tok: Token } | null = null;
    let className: string | undefined;
    const mods = { signed: 0, unsigned: 0, short: 0, long: 0 };
    let sawAny = false;
    while (peek().kind === 'ident') {
      const t = peek();
      const w = t.text;
      const scoped: string | null = base === null && className === undefined ? scopedWord(0) : null;
      if (scoped !== null) {
        // `MFRC522::MIFARE_Key key;`, `MFRC522::StatusCode status`: three tokens, one type word.
        take();
        take();
        take();
        if (isLibraryClass(scoped)) className = scoped;
        else base = { word: scoped, tok: t };
        sawAny = true;
        continue;
      }
      if (Object.hasOwn(UNSUPPORTED_TYPE_WORDS, w)) {
        unsupported(UNSUPPORTED_TYPE_WORDS[w as keyof typeof UNSUPPORTED_TYPE_WORDS], t);
      }
      const nested = base === null && className === undefined ? nestedClass(0) : null;
      if (nested !== null) {
        className = nested;
        take();
        take();
        take();
        sawAny = true;
        continue;
      }
      if (base === null && className === undefined && isLibraryClass(w)) {
        className = w;
        take();
        for (let n = templateEnd(0); n > 0; n--) take();
        sawAny = true;
        continue;
      } else if (QUALIFIERS.has(w)) {
        if (w === 'const') isConst = true;
        if (w === 'static') isStatic = true;
      } else if (MODIFIERS.has(w)) {
        mods[w as keyof typeof mods]++;
      } else if (Object.hasOwn(BASE_TYPES, w)) {
        if (base !== null) fail('syntax', t, { expected: '<name>', found: w });
        base = { word: w, tok: t };
      } else {
        break;
      }
      sawAny = true;
      take();
    }
    if (!sawAny) fail('syntax', start, { expected: '<type>', found: start.text });
    const span = from(start);
    const anyMod = mods.signed + mods.unsigned + mods.short + mods.long > 0;
    if (className !== undefined) {
      if (anyMod) fail('syntax', span, { expected: '<type>', found: className });
      return { type: 'int', className, isConst, isStatic, span };
    }
    if (mods.long >= 2) unsupported('longLong', span);
    if ((mods.signed && mods.unsigned) || (mods.short && mods.long) || mods.signed > 1) {
      fail('syntax', span, { expected: '<type>', found: 'signed' });
    }
    let type: ValueType;
    const word = base?.word;
    if (word === undefined && !anyMod) {
      return fail('syntax', peek(), { expected: '<type>', found: peek().text });
    } else if (word === 'char') {
      if (mods.short || mods.long) fail('syntax', span, { expected: '<type>', found: 'char' });
      type = mods.unsigned ? 'byte' : 'char';
      // `const char *ssid = "…"`: read-only text, which the subset holds as a String (ADR-0068).
      if (type === 'char' && isConst && is('*')) {
        take();
        return { type: 'String', isConst, isStatic, span: from(start) };
      }
    } else if (word === 'double' || (word === 'float' && !anyMod)) {
      if (mods.signed || mods.unsigned || mods.short) {
        fail('syntax', span, { expected: '<type>', found: word });
      }
      type = 'float';
    } else if (word === undefined || word === 'int') {
      if (mods.long) type = mods.unsigned ? 'ulong' : 'long';
      else type = mods.unsigned ? 'uint' : 'int';
    } else {
      if (anyMod) fail('syntax', base?.tok ?? span, { expected: '<name>', found: word });
      type = BASE_TYPES[word] ?? 'int';
      // A library value type with methods (`DateTime now`, #241): the variable remembers it.
      if (Object.hasOwn(LIBRARY_VALUE_CLASSES, word))
        return { type, isConst, isStatic, span, valueClass: word };
      const fixed = LIBRARY_ARRAY_TYPES[word];
      if (fixed !== undefined && Object.hasOwn(LIBRARY_ARRAY_TYPES, word))
        return { type, isConst, isStatic, span, fixedLength: fixed.length };
    }
    return { type, isConst, isStatic, span };
  }

  /** After a type: `*` and `&` mean pointers and references, which are unsupported. */
  function rejectPointer(spec: TypeSpec): void {
    // `const String &text`: a String can't be changed in place, so this is the same as a copy.
    if (spec.type === 'String' && spec.isConst && is('&')) take();
    if (is('*')) unsupported(spec.type === 'char' ? 'charArray' : 'pointer', peek());
    if (is('&') || is('&&')) unsupported('reference', peek());
  }

  // ---- Top level -------------------------------------------------------

  function parseTopLevel(): TopLevel {
    const start = peek();
    if (start.kind === 'include') {
      take();
      return { kind: 'include', span: start, name: start.text };
    }
    if (start.kind === 'ident' && !isTypeStart() && peek(1).kind === 'ident') {
      fail('unknownType', start, { name: start.text });
    }
    if (!isTypeStart()) {
      fail('syntax', start, { expected: '<declaration>', found: start.text });
    }
    const spec = parseTypeSpec();
    rejectPointer(spec);
    if (is('::')) unsupported('class', peek());
    const name = expectName();
    // `Servo s;` or a constructed object, `DHT dht(2, DHT22);`: never a function.
    if (is('(') && spec.className === undefined) return parseFunction(spec, name, start);
    return parseVarDeclRest(spec, name, start);
  }

  function parseFunction(spec: TypeSpec, name: Token, start: Span): FunctionDecl {
    expect('(');
    const params: Param[] = [];
    if (is('void') && is(')', 1)) take();
    else if (!is(')')) {
      do {
        const pStart = peek();
        const ps = parseTypeSpec();
        if (ps.type === 'void') fail('typeMismatch', ps.span, { found: 'void' });
        // Passing a library object to a function needs references: not part of the subset.
        if (ps.className !== undefined) unsupported('class', ps.span);
        rejectPointer(ps);
        const pName = peek().kind === 'ident' ? expectName() : null;
        let isArray = ps.fixedLength !== undefined;
        if (!isArray && accept('[')) {
          if (!is(']')) parseExpression();
          expect(']');
          isArray = true;
          if (is('[')) unsupported('multiArray', peek());
        }
        if (is('=')) fail('syntax', peek(), { expected: ')', found: '=' });
        params.push({
          name: pName?.text ?? '',
          span: pName ?? from(pStart),
          type: ps.type as Scalar,
          isArray,
          isConst: ps.isConst,
          ...(ps.valueClass !== undefined && { valueClass: ps.valueClass }),
        });
      } while (accept(','));
    }
    expect(')');
    if (accept(';')) {
      return {
        kind: 'function',
        span: from(start),
        name: name.text,
        nameSpan: name,
        returnType: spec.type,
        params,
        body: null,
        endSpan: lastSpan(),
      };
    }
    if (!is('{')) fail('syntax', peek(), { expected: '{', found: peek().text });
    const body = parseBlock();
    return {
      kind: 'function',
      span: from(start),
      name: name.text,
      nameSpan: name,
      returnType: spec.type,
      params,
      body,
      endSpan: lastSpan(),
    };
  }

  function parseDeclarator(spec: TypeSpec, name: Token): Declarator {
    if (spec.className !== undefined) {
      // Arrays of objects aren't part of the subset.
      if (is('[')) unsupported('class', peek());
      if (accept('=')) {
        // `File f = SD.open(…);`: an object a library method gives (#248).
        if (peek().text !== spec.className) {
          const initStart = peek();
          const init = parseAssign();
          return { name: name.text, span: name, init, initSpan: from(initStart) };
        }
        // `MD_Parola P = MD_Parola(…);`: the same as `MD_Parola P(…);`.
        const cls = peek();
        if (cls.text !== spec.className)
          fail('syntax', cls, { expected: spec.className, found: cls.text });
        take();
        for (let n = templateEnd(0); n > 0; n--) take();
        if (!is('(')) fail('syntax', peek(), { expected: '(', found: peek().text });
      }
      if (!accept('(')) return { name: name.text, span: name };
      // Constructor arguments; `&Wire` passes a library object, as in the screen examples.
      const ctorArgs: Expr[] = [];
      const parseArgs = () => {
        if (is(')')) return;
        do {
          const amp = peek();
          if (accept('&')) {
            const object = expectName();
            ctorArgs.push({ kind: 'name', span: joinSpans(amp, object), name: object.text });
          } else if (LIBRARY_PANELS.has(peek().text) && is('(', 1)) {
            // `GxEPD2_BW<…> display(GxEPD2_290_T94(CS, DC, RST, BUSY))`: the panel's Pins are the display's.
            take();
            take();
            parseArgs();
            expect(')');
          } else {
            ctorArgs.push(parseAssign());
          }
        } while (accept(','));
      };
      parseArgs();
      expect(')');
      return { name: name.text, span: name, ctorArgs };
    }
    let arraySize: Expr | null | undefined;
    let arrayCols: Expr | undefined;
    if (spec.fixedLength !== undefined) {
      // `DeviceAddress probe;`: a library array type is already its size.
      arraySize = { kind: 'number', span: name, value: spec.fixedLength, type: 'int' };
    } else if (accept('[')) {
      arraySize = is(']') ? null : parseAssign();
      expect(']');
      // Two dimensions (a keypad's key map); three or more aren't part of the subset.
      if (accept('[')) {
        if (is(']')) fail('syntax', peek(), { expected: '<expression>', found: ']' });
        arrayCols = parseAssign();
        expect(']');
        if (is('[')) unsupported('multiArray', peek());
      }
    }
    const array = arraySize !== undefined ? { arraySize, ...(arrayCols && { arrayCols }) } : {};
    if (!accept('=')) return { name: name.text, span: name, ...array };
    if (is('{')) {
      const open = take();
      const initList: Expr[] = [];
      const initRows: Expr[][] = [];
      const list = (into: Expr[]) => {
        if (is('}')) return;
        do {
          if (is('}')) break; // trailing comma
          if (is('{')) unsupported('multiArray', peek());
          into.push(parseAssign());
        } while (accept(','));
      };
      if (arrayCols !== undefined && is('{')) {
        // One list for each row: `{ {'1', '2'}, {'3', '4'} }`.
        do {
          if (is('}')) break;
          expect('{');
          const row: Expr[] = [];
          list(row);
          expect('}');
          initRows.push(row);
        } while (accept(','));
      } else {
        list(initList);
      }
      expect('}');
      return {
        name: name.text,
        span: name,
        ...array,
        ...(initRows.length > 0 ? { initRows } : { initList }),
        initSpan: from(open),
      };
    }
    const init = parseAssign();
    // `char name[] = "Ada"`: text in a char array. The subset keeps text in a String.
    if (arraySize !== undefined && spec.type === 'char')
      unsupported('charArray', joinSpans(spec.span, name));
    return { name: name.text, span: name, ...array, init, initSpan: init.span };
  }

  function parseVarDeclRest(spec: TypeSpec, first: Token, start: Span): VarDecl {
    if (spec.type === 'void') fail('typeMismatch', spec.span, { found: 'void' });
    const declarators = [parseDeclarator(spec, first)];
    while (accept(',')) {
      rejectPointer(spec);
      declarators.push(parseDeclarator(spec, expectName()));
    }
    if (is('(')) fail('syntax', peek(), { expected: ';', found: '(' });
    expect(';');
    return { kind: 'var', span: from(start), spec, declarators };
  }

  // ---- Statements ------------------------------------------------------

  function parseBlock(): Block {
    const open = expect('{');
    const body: Stmt[] = [];
    while (!is('}')) {
      if (peek().kind === 'eof') fail('syntax', peek(), { expected: '}', found: peek().text });
      body.push(parseStatement());
    }
    take();
    return { kind: 'block', span: from(open), body };
  }

  function parseParenExpr(): Expr {
    expect('(');
    const e = parseExpression();
    expect(')');
    return e;
  }

  function parseStatement(): Stmt {
    const start = peek();
    enter(start);
    try {
      return parseStatementInner(start);
    } finally {
      depth--;
    }
  }

  function parseStatementInner(start: Token): Stmt {
    if (start.kind === 'eof') fail('syntax', start, { expected: '<statement>', found: start.text });
    if (start.kind === 'ident') {
      switch (start.text) {
        case 'if': {
          take();
          const test = parseParenExpr();
          const then = parseStatement();
          const otherwise = accept('else') ? parseStatement() : null;
          return { kind: 'if', span: from(start), test, then, otherwise };
        }
        case 'while': {
          take();
          const test = parseParenExpr();
          const body = parseStatement();
          return { kind: 'while', span: joinSpans(start, test.span), test, body };
        }
        case 'do': {
          take();
          const body = parseStatement();
          expect('while');
          const test = parseParenExpr();
          expect(';');
          return { kind: 'doWhile', span: from(start), test, body };
        }
        case 'for': {
          take();
          expect('(');
          let init: Stmt | null = null;
          if (!accept(';')) {
            if (isTypeStart()) {
              const s = peek();
              const spec = parseTypeSpec();
              rejectPointer(spec);
              init = parseVarDeclRest(spec, expectName(), s);
            } else {
              const e = parseExpression();
              expect(';');
              init = { kind: 'expr', span: e.span, expr: e };
            }
          }
          const test = is(';') ? null : parseExpression();
          expect(';');
          const update = is(')') ? null : parseExpression();
          expect(')');
          const header = lastSpan();
          const body = parseStatement();
          return { kind: 'for', span: joinSpans(start, header), init, test, update, body };
        }
        case 'switch': {
          take();
          const test = parseParenExpr();
          const header = lastSpan();
          expect('{');
          const body: Stmt[] = [];
          while (!is('}')) {
            if (peek().kind === 'eof')
              fail('syntax', peek(), { expected: '}', found: peek().text });
            body.push(parseStatement());
          }
          take();
          return { kind: 'switch', span: joinSpans(start, header), test, body };
        }
        case 'case': {
          take();
          const test = parseConditional();
          if (is('...')) fail('syntax', peek(), { expected: ':', found: '...' });
          expect(':');
          return { kind: 'case', span: from(start), test };
        }
        case 'default':
          take();
          expect(':');
          return { kind: 'default', span: from(start) };
        case 'break':
          take();
          expect(';');
          return { kind: 'break', span: from(start) };
        case 'continue':
          take();
          expect(';');
          return { kind: 'continue', span: from(start) };
        case 'return': {
          take();
          const value = is(';') ? null : parseExpression();
          expect(';');
          return { kind: 'return', span: from(start), value };
        }
        case 'goto':
          return unsupported('goto', start);
        case 'else':
          return fail('syntax', start, { expected: '<statement>', found: 'else' });
      }
      if (isTypeStart()) {
        const spec = parseTypeSpec();
        rejectPointer(spec);
        const name = expectName();
        // A function inside a function.
        if (is('(')) fail('syntax', peek(), { expected: ';', found: '(' });
        return parseVarDeclRest(spec, name, start);
      }
      if (peek(1).kind === 'ident' && !KEYWORDS.has(start.text)) {
        fail('unknownType', start, { name: start.text });
      }
    }
    if (start.kind === 'punct' && start.text === '{') return parseBlock();
    if (accept(';')) return { kind: 'empty', span: start };
    const expr = parseExpression();
    expect(';');
    return { kind: 'expr', span: from(start), expr };
  }

  // ---- Expressions -----------------------------------------------------

  function parseExpression(): Expr {
    let e = parseAssign();
    let count = 0;
    while (is(',')) {
      take();
      enter(e.span);
      count++;
      const right = parseAssign();
      e = { kind: 'comma', span: joinSpans(e.span, right.span), left: e, right };
    }
    depth -= count;
    return e;
  }

  function parseAssign(): Expr {
    enter(peek());
    try {
      const target = parseConditional();
      const t = peek();
      if (t.kind === 'punct' && ASSIGN_OPS.has(t.text)) {
        take();
        const value = parseAssign();
        return {
          kind: 'assign',
          span: joinSpans(target.span, value.span),
          op: t.text as AssignOp,
          target,
          value,
        };
      }
      return target;
    } finally {
      depth--;
    }
  }

  function parseConditional(): Expr {
    const test = parseBinary(1);
    if (!accept('?')) return test;
    const then = parseExpression();
    expect(':');
    const otherwise = parseAssign();
    return {
      kind: 'conditional',
      span: joinSpans(test.span, otherwise.span),
      test,
      then,
      otherwise,
    };
  }

  function parseBinary(minPrec: number): Expr {
    let left = parseUnary();
    let count = 0;
    while (true) {
      const t = peek();
      const prec = t.kind === 'punct' ? BINARY_PRECEDENCE[t.text] : undefined;
      if (prec === undefined || prec < minPrec) break;
      take();
      enter(t);
      count++;
      const right = parseBinary(prec + 1);
      left = {
        kind: 'binary',
        span: joinSpans(left.span, right.span),
        op: t.text as BinaryOp,
        left,
        right,
      };
    }
    depth -= count;
    return left;
  }

  function parseUnary(): Expr {
    const t = peek();
    enter(t);
    try {
      return parseUnaryInner(t);
    } finally {
      depth--;
    }
  }

  function parseUnaryInner(t: Token): Expr {
    if (t.kind === 'punct') {
      switch (t.text) {
        case '-':
        case '+':
        case '!':
        case '~': {
          take();
          const operand = parseUnary();
          return { kind: 'unary', span: joinSpans(t, operand.span), op: t.text, operand };
        }
        case '++':
        case '--': {
          take();
          const target = parseUnary();
          return {
            kind: 'update',
            span: joinSpans(t, target.span),
            op: t.text,
            prefix: true,
            target,
          };
        }
        case '&':
        case '*':
          return unsupported('pointer', t);
        case '(':
          // `(MFRC522::StatusCode) x`: a cast to a library's scoped value type (#241).
          if (isTypeStart(1) || (scopedWord(1) !== null && peek(4).text === ')')) {
            take();
            const spec = parseTypeSpec();
            rejectPointer(spec);
            expect(')');
            if (spec.type === 'void') fail('typeMismatch', spec.span, { found: 'void' });
            const operand = parseUnary();
            return {
              kind: 'cast',
              span: joinSpans(t, operand.span),
              type: spec.type as Scalar,
              operand,
            };
          }
          break;
      }
    }
    if (t.kind === 'ident') {
      if (t.text === 'new' || t.text === 'delete') unsupported('dynamicMemory', t);
      if (t.text === 'sizeof') {
        take();
        if (is('(') && isTypeStart(1)) {
          take();
          const spec = parseTypeSpec();
          rejectPointer(spec);
          if (is('[')) fail('syntax', peek(), { expected: ')', found: '[' });
          expect(')');
          if (spec.type === 'void') fail('typeMismatch', spec.span, { found: 'void' });
          return { kind: 'sizeofType', span: from(t), type: spec.type as Scalar };
        }
        const operand = parseUnary();
        return { kind: 'sizeofExpr', span: joinSpans(t, operand.span), operand };
      }
    }
    return parsePostfix();
  }

  function parsePostfix(): Expr {
    let e = parsePrimary();
    while (true) {
      const t = peek();
      if (t.kind !== 'punct') break;
      if (t.text === '[') {
        // Two indexes at most (`keys[r][c]`); the compiler checks the array has two dimensions.
        if (e.kind === 'index' && e.array.kind === 'index') unsupported('multiArray', t);
        take();
        const index = parseExpression();
        expect(']');
        e = { kind: 'index', span: from(e.span), array: e, index };
      } else if (t.text === '(') {
        take();
        const args: Expr[] = [];
        if (!is(')')) {
          do args.push(parseCallArg());
          while (accept(','));
        }
        expect(')');
        e = { kind: 'call', span: from(e.span), callee: e, args };
      } else if (t.text === '++' || t.text === '--') {
        take();
        e = { kind: 'update', span: from(e.span), op: t.text, prefix: false, target: e };
      } else if (t.text === '.') {
        take();
        const prop = expectName();
        e =
          e.kind === 'name'
            ? { kind: 'member', span: from(e.span), object: e.name, property: prop.text }
            : { kind: 'member', span: from(e.span), object: '', property: prop.text, value: e };
        if (prop.text === 'addLeds' && is('<')) {
          // FastLED's `addLeds<WS2812B, 6, GRB>(leds, 8)`: the template's values go first.
          take();
          const templateArgs: Expr[] = [];
          do templateArgs.push(parseBinary(8));
          while (accept(','));
          expect('>');
          expect('(');
          const args: Expr[] = [...templateArgs];
          if (!is(')')) {
            do args.push(parseAssign());
            while (accept(','));
          }
          expect(')');
          e = { kind: 'call', span: from(e.span), callee: e, args };
        }
      } else if (t.text === '->') {
        unsupported('pointer', t);
      } else {
        break;
      }
    }
    return e;
  }

  /**
   * A call's argument: an expression, or `&name` alone, a library method's
   * out-parameter (#237). Any other `&` is a pointer, outside the subset.
   */
  function parseCallArg(): Expr {
    const amp = peek();
    // `&(mfrc522.uid)`: a library object's member passed by address (#241).
    if (is('&') && peek(1).text === '(' && peek(2).kind === 'ident' && peek(3).text === '.') {
      take();
      return parsePrimary();
    }
    if (
      is('&') &&
      peek(1).kind === 'ident' &&
      (peek(2).text === ',' || peek(2).text === ')') &&
      peek(2).kind === 'punct'
    ) {
      take();
      const name = expectName();
      return { kind: 'name', span: joinSpans(amp, name), name: name.text, ref: true };
    }
    return parseAssign();
  }

  function parsePrimary(): Expr {
    const t = peek();
    switch (t.kind) {
      case 'number':
      case 'char':
        take();
        return { kind: 'number', span: t, value: t.value, type: t.type };
      case 'string': {
        take();
        let value = t.str;
        while (peek().kind === 'string') value += take().str;
        return { kind: 'string', span: from(t), value };
      }
      case 'ident': {
        if (t.text === 'true' || t.text === 'false') {
          take();
          return { kind: 'number', span: t, value: t.text === 'true' ? 1 : 0, type: 'bool' };
        }
        if (
          (Object.hasOwn(LIBRARY_TYPES, t.text) || LIBRARY_SCOPES.has(t.text)) &&
          is('::', 1) &&
          peek(2).kind === 'ident'
        ) {
          // `CRGB::Red`: a library constant named in its type.
          take();
          take();
          const member = take();
          return { kind: 'name', span: from(t), name: `${t.text}::${member.text}` };
        }
        if (Object.hasOwn(LIBRARY_TYPES, t.text) && is('(', 1)) {
          // `CRGB(255, 0, 0)`, `SPISettings(1000000, MSBFIRST, SPI_MODE0)`: a library function making a value.
          take();
          return { kind: 'name', span: t, name: t.text };
        }
        if (t.text === 'String' && is('(', 1)) {
          // `String(x)` and `String(x, HEX)`: a built-in function making a String (ADR-0068).
          take();
          return { kind: 'name', span: t, name: t.text };
        }
        if (FUNCTION_CASTS.has(t.text) && is('(', 1)) {
          take();
          take();
          const operand = parseExpression();
          expect(')');
          const word = t.text === 'unsigned' ? 'word' : t.text;
          const type: Scalar = word === 'long' ? 'long' : (BASE_TYPES[word] as Scalar);
          return { kind: 'cast', span: from(t), type, operand };
        }
        if (Object.hasOwn(UNSUPPORTED_TYPE_WORDS, t.text)) {
          unsupported(UNSUPPORTED_TYPE_WORDS[t.text as keyof typeof UNSUPPORTED_TYPE_WORDS], t);
        }
        if (KEYWORDS.has(t.text)) fail('syntax', t, { expected: '<expression>', found: t.text });
        // A library class's constant, `AccelStepper::DRIVER` (#243): one name.
        if (isLibraryClass(t.text) && is('::', 1) && peek(2).kind === 'ident') {
          take();
          take();
          const member = take();
          return { kind: 'name', span: from(t), name: `${t.text}::${member.text}` };
        }
        take();
        // `BH1750::CONTINUOUS_HIGH_RES_MODE`: a library class's constant (#237).
        if (is('::') && peek(1).kind === 'ident') {
          take();
          const member = take();
          return { kind: 'name', span: joinSpans(t, member), name: `${t.text}::${member.text}` };
        }
        return { kind: 'name', span: t, name: t.text };
      }
      case 'punct':
        if (t.text === '(') {
          take();
          const e = parseExpression();
          expect(')');
          return e;
        }
        if (t.text === '{') fail('syntax', t, { expected: '<expression>', found: '{' });
        break;
      case 'eof':
        break;
    }
    return fail('syntax', t, { expected: '<expression>', found: t.text });
  }

  const program: TopLevel[] = [];
  while (peek().kind !== 'eof') program.push(parseTopLevel());
  return program;
}
