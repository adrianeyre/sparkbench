import { describe, expect, it } from 'vitest';
import { createPrng } from '../prng';
import { compileProgram } from './compiler';
import { DIAGNOSTIC_CODES, UNSUPPORTED_FEATURES, type Diagnostic } from './diagnostics';
import { MAX_SOURCE_LENGTH } from './lexer';

const errorsOf = (source: string): readonly Diagnostic[] => {
  const result = compileProgram(source);
  return result.ok ? [] : result.errors;
};
const firstError = (source: string): Diagnostic | undefined => errorsOf(source)[0];
const withSetup = (top: string, body = ''): string =>
  `${top}\nvoid setup() {\n${body}\n}\nvoid loop() {}\n`;

describe('unsupported features (acceptance: an error naming the feature and the line)', () => {
  const cases: [string, string, string, number][] = [
    // [what, program, feature, line]
    ['a pointer declaration', withSetup('int x;\nint *p;'), 'pointer', 2],
    ['address-of', withSetup('int x;', 'int y = 0;\ny = &x;'), 'pointer', 4],
    ['a dereference', withSetup('', '*p = 3;'), 'pointer', 3],
    ['->', withSetup('', 'p->x = 3;'), 'pointer', 3],
    ['a reference parameter', withSetup('void f(int &x) {}'), 'reference', 1],
    ['struct', withSetup('\nstruct Point { int x; };'), 'struct', 2],
    ['class', withSetup('class Led {};'), 'class', 1],
    ['union', withSetup('union U { int a; };'), 'union', 1],
    ['enum', withSetup('enum State { ON, OFF };'), 'enum', 1],
    ['typedef', withSetup('typedef int number;'), 'typedef', 1],
    ['template', withSetup('template <typename T> T id(T x) { return x; }'), 'template', 1],
    ['#ifdef', withSetup('#ifdef DEBUG\n#endif'), 'preprocessor', 1],
    ['#pragma', withSetup('#pragma pack(1)'), 'preprocessor', 1],
    ['a function-like macro', withSetup('#define SQUARE(x) ((x) * (x))'), 'macroFunction', 1],
    ['a char array', withSetup('char name[] = "Ada";'), 'charArray', 1],
    ['char *', withSetup('', 'char *name;'), 'charArray', 3],
    ['new', withSetup('int x;', 'x = new int;'), 'dynamicMemory', 3],
    ['delete', withSetup('int x;', 'delete x;'), 'dynamicMemory', 3],
    ['malloc', withSetup('', '\nmalloc(10);'), 'dynamicMemory', 4],
    ['free', withSetup('', 'free(0);'), 'dynamicMemory', 3],
    ['goto', withSetup('', 'goto end;'), 'goto', 3],
    ['a 3-D array', withSetup('int grid[3][3][3];'), 'multiArray', 1],
    ['one index into a 2-D array', withSetup('int g[2][2];', 'g[1] = 0;'), 'multiArray', 3],
    ['a 2-D index', withSetup('int g[3];', 'g[1][2] = 0;'), 'multiArray', 3],
    ['ISR', withSetup('', 'ISR(1);'), 'interrupt', 3],
    ['Serial.readBytes', withSetup('', 'Serial.readBytes(0, 4);'), 'serialInput', 3],
    ['Serial.find', withSetup('', 'Serial.find(0);'), 'serialInput', 3],
    ['long long', withSetup('long long big;'), 'longLong', 1],
    ['a struct member', withSetup('int p;', 'p.x = 1;'), 'struct', 3],
  ];

  it.each(cases)('%s', (_what, source, feature, line) => {
    const e = firstError(source);
    expect(e).toMatchObject({ code: 'unsupported', data: { feature }, line });
    expect(e?.message).toContain(`Line ${line}`);
  });

  it('lists every unsupported feature it can report', () => {
    const reported = new Set(cases.map((c) => c[2]));
    for (const f of reported) expect(UNSUPPORTED_FEATURES).toContain(f);
  });
});

describe('syntax errors (acceptance: line number, expected and found)', () => {
  it('reports a missing semicolon at the next token', () => {
    expect(firstError('int x = 5\nint y;\nvoid setup() {}\nvoid loop() {}')).toMatchObject({
      code: 'syntax',
      line: 2,
      column: 1,
      endLine: 2,
      endColumn: 4,
      data: { expected: ';', found: 'int' },
    });
  });

  it('reports a missing closing brace at the end of the file', () => {
    expect(firstError('void setup() {\n  int x = 1;\n')).toMatchObject({
      code: 'syntax',
      line: 3,
      data: { expected: '}', found: '<end of file>' },
    });
  });

  it('reports a missing expression and a missing bracket', () => {
    expect(firstError(withSetup('', 'int x = ;'))).toMatchObject({
      code: 'syntax',
      line: 3,
      column: 9,
      data: { expected: '<expression>', found: ';' },
    });
    expect(firstError(withSetup('', 'if (1 { }'))).toMatchObject({
      code: 'syntax',
      line: 3,
      data: { expected: ')', found: '{' },
    });
  });

  it('reports bad characters, numbers, strings and comments', () => {
    expect(firstError(withSetup('int x = 5 $;'))).toMatchObject({
      code: 'unexpectedCharacter',
      line: 1,
      column: 11,
      data: { character: '$' },
    });
    expect(firstError(withSetup('int x = 09;'))).toMatchObject({
      code: 'invalidNumber',
      data: { text: '09' },
    });
    expect(firstError(withSetup('long x = 99999999999;'))).toMatchObject({
      code: 'numberTooLarge',
    });
    expect(firstError(withSetup('', 'Serial.print("oops);'))).toMatchObject({
      code: 'syntax',
      line: 3,
      data: { expected: '"', found: '<end of line>' },
    });
    expect(firstError('/* never closed\nvoid setup() {}')).toMatchObject({
      code: 'syntax',
      line: 1,
      data: { expected: '*/', found: '<end of file>' },
    });
  });

  it('gives every diagnostic a sensible range and an English message', () => {
    const e = firstError(withSetup('int x = 5 $;'));
    expect(e?.endLine).toBe(1);
    expect(e?.endColumn).toBeGreaterThan(e?.column ?? 0);
    expect(e?.message).toBe("Line 1: Unexpected character '$'");
  });
});

describe('other compile errors', () => {
  const cases: [string, string, string, Record<string, string | number>, number][] = [
    ['an unknown name', withSetup('', 'x = 1;'), 'unknownName', { name: 'x' }, 3],
    ['an unknown function', withSetup('', 'blink();'), 'unknownName', { name: 'blink' }, 3],
    [
      'an unknown Serial method',
      withSetup('', 'Serial.listen();'),
      'unknownName',
      { name: 'Serial.listen' },
      3,
    ],
    [
      'a library class without its #include',
      withSetup('Servo arm;'),
      'libraryNotIncluded',
      { name: 'Servo', library: 'Servo' },
      1,
    ],
    ['a duplicate global', withSetup('int a;\nint a;'), 'duplicateName', { name: 'a' }, 2],
    ['a duplicate local', withSetup('', 'int a;\nint a;'), 'duplicateName', { name: 'a' }, 4],
    [
      'a duplicate function',
      withSetup('void f() {}\nvoid f() {}'),
      'duplicateName',
      { name: 'f' },
      2,
    ],
    [
      'redefining a built-in constant',
      withSetup('int HIGH = 2;'),
      'duplicateName',
      { name: 'HIGH' },
      1,
    ],
    [
      'redefining a built-in function',
      withSetup('int map(int x) { return x; }'),
      'duplicateName',
      { name: 'map' },
      1,
    ],
    [
      'a duplicate #define',
      withSetup('#define A 1\n#define A 2'),
      'duplicateName',
      { name: 'A' },
      2,
    ],
    [
      'using a void value',
      withSetup('void f() {}', 'int x = f();'),
      'typeMismatch',
      { found: 'void' },
      3,
    ],
    [
      'a float array index',
      withSetup('int a[2];', 'a[1.5] = 0;'),
      'typeMismatch',
      { expected: 'int', found: 'float' },
      3,
    ],
    [
      '% on floats',
      withSetup('', 'float f = 5.0 % 2;'),
      'typeMismatch',
      { expected: 'int', found: 'float' },
      3,
    ],
    [
      'text where a number is needed',
      withSetup('', 'int x = "hi";'),
      'typeMismatch',
      { expected: 'int', found: 'String' },
      3,
    ],
    [
      'the wrong array type',
      withSetup('long a[2];\nint sum(int x[]) { return x[0]; }', 'sum(a);'),
      'typeMismatch',
      { expected: 'int[]', found: 'long[]' },
      4,
    ],
    [
      'setup with a value',
      'int setup() { return 1; }\nvoid loop() {}',
      'typeMismatch',
      { expected: 'void setup()' },
      1,
    ],
    [
      'too few arguments',
      withSetup('', 'digitalWrite(13);'),
      'wrongArgumentCount',
      { name: 'digitalWrite', expected: 2, found: 1 },
      3,
    ],
    [
      'too many arguments',
      withSetup('int f(int a) { return a; }', 'f(1, 2);'),
      'wrongArgumentCount',
      { name: 'f', expected: 1, found: 2 },
      3,
    ],
    [
      'Serial.print with nothing',
      withSetup('', 'Serial.print();'),
      'wrongArgumentCount',
      { name: 'Serial.print', expected: 1, found: 0 },
      3,
    ],
    [
      'assigning a const',
      withSetup('const int a = 1;', 'a = 2;'),
      'notAssignable',
      { name: 'a' },
      3,
    ],
    [
      'assigning a const array',
      withSetup('const int a[] = {1};', 'a[0]++;'),
      'notAssignable',
      { name: 'a' },
      3,
    ],
    ['assigning a literal', withSetup('', '5 = 3;'), 'notAssignable', {}, 3],
    ['indexing a variable', withSetup('int a;', 'a[0] = 1;'), 'notAnArray', { name: 'a' }, 3],
    ['calling a variable', withSetup('int a;', 'a(1);'), 'notAFunction', { name: 'a' }, 3],
    ['a variable array size', withSetup('', 'int n = 3;\nint a[n];'), 'notConstant', {}, 4],
    [
      'a variable case label',
      withSetup('', 'int n = 3;\nswitch (1) { case n: break; }'),
      'notConstant',
      {},
      4,
    ],
    [
      'a static initialiser that is not constant',
      withSetup('', 'static int t = millis();'),
      'notConstant',
      {},
      3,
    ],
    ['a zero-length array', withSetup('int a[0];'), 'arraySize', { size: 0 }, 1],
    ['an array with no size', withSetup('int a[];'), 'arraySize', { size: '[]' }, 1],
    [
      'too many initial values',
      withSetup('int a[2] = {1, 2, 3};'),
      'tooManyInitialisers',
      { expected: 2, found: 3 },
      1,
    ],
    [
      'a duplicate case',
      withSetup('', 'switch (1) { case 1: case 1: break; }'),
      'duplicateCase',
      { value: 1 },
      3,
    ],
    ['a case outside a switch', withSetup('', 'case 1: ;'), 'caseOutsideSwitch', {}, 3],
    [
      'huge arrays',
      withSetup('long a[10000];\nlong b[10000];'),
      'tooMuchMemory',
      { max: 65536 },
      2,
    ],
    ['break outside a loop', withSetup('', 'break;'), 'breakOutsideLoop', {}, 3],
    [
      'continue in a switch only',
      withSetup('', 'switch (1) { default: continue; }'),
      'continueOutsideLoop',
      {},
      3,
    ],
    ['return a value from void', withSetup('', 'return 1;'), 'returnValue', { name: 'setup' }, 3],
    [
      'return nothing from int',
      withSetup('int f() { return; }'),
      'missingReturnValue',
      { name: 'f' },
      1,
    ],
    [
      'a called prototype with no body',
      withSetup('void blink();', 'blink();'),
      'missingFunction',
      { name: 'blink' },
      3,
    ],
  ];

  it.each(cases)('%s', (_what, source, code, data, line) => {
    expect(firstError(source)).toMatchObject({ code, data, line });
  });

  it('needs setup() and loop()', () => {
    expect(errorsOf('void loop() {}')).toMatchObject([
      { code: 'missingFunction', data: { name: 'setup' } },
    ]);
    expect(errorsOf('void setup() {}')).toMatchObject([
      { code: 'missingFunction', data: { name: 'loop' } },
    ]);
    expect(errorsOf('')).toMatchObject([
      { code: 'missingFunction', data: { name: 'setup' } },
      { code: 'missingFunction', data: { name: 'loop' } },
    ]);
  });

  it('reports one error per bad statement, in order', () => {
    expect(
      errorsOf(withSetup('', 'a = 1;\nint ok = 2;\nb = 2;')).map((e) => [e.code, e.line]),
    ).toEqual([
      ['unknownName', 3],
      ['unknownName', 5],
    ]);
  });

  it('accepts a prototype before its definition, and static/volatile', () => {
    expect(
      compileProgram(
        withSetup('void blink(int n);\nvolatile int count;\nvoid blink(int n) {}', 'blink(2);'),
      ).ok,
    ).toBe(true);
  });
});

describe('pathological input', () => {
  it('rejects very long programs', () => {
    expect(firstError(' '.repeat(MAX_SOURCE_LENGTH + 1))).toMatchObject({
      code: 'sourceTooLong',
      data: { length: MAX_SOURCE_LENGTH + 1, max: MAX_SOURCE_LENGTH },
    });
  });

  it('rejects deep nesting without overflowing the JavaScript stack', () => {
    const parens = withSetup('', `int x = ${'('.repeat(5000)}1${')'.repeat(5000)};`);
    expect(firstError(parens)?.code).toBe('tooDeep');
    const blocks = withSetup('', `${'{'.repeat(5000)}${'}'.repeat(5000)}`);
    expect(firstError(blocks)?.code).toBe('tooDeep');
    const chain = withSetup('', `int x = ${Array(5000).fill('1').join(' + ')};`);
    expect(firstError(chain)?.code).toBe('tooDeep');
    const unary = withSetup('', `int x = ${'-'.repeat(5000)}1;`);
    expect(firstError(unary)?.code).toBe('tooDeep');
    const assigns = withSetup('int a;', `${'a = '.repeat(5000)}1;`);
    expect(firstError(assigns)?.code).toBe('tooDeep');
    const elses = withSetup('', `${'if (1) {} else '.repeat(3000)};`);
    expect(firstError(elses)?.code).toBe('tooDeep');
    const macros = '#define A B\n#define B A\n' + withSetup('', 'int x = A;');
    expect(firstError(macros)?.code).toBe('unknownName');
  });

  it('accepts reasonable nesting', () => {
    const ok = withSetup(
      '',
      `int x = ${'('.repeat(40)}1${')'.repeat(40)};\n${'{'.repeat(40)}${'}'.repeat(40)}`,
    );
    expect(compileProgram(ok).ok).toBe(true);
  });

  it('never throws, whatever the input', () => {
    const random = createPrng(98);
    const pieces = [
      'int',
      'long',
      'x',
      'y',
      '(',
      ')',
      '{',
      '}',
      '[',
      ']',
      ';',
      ',',
      '=',
      '+',
      '-',
      '*',
      '/',
      '%',
      '<<',
      '>>',
      '&&',
      '||',
      '!',
      '~',
      '?',
      ':',
      '1',
      '2.5',
      '"s"',
      "'c'",
      'if',
      'else',
      'for',
      'while',
      'do',
      'switch',
      'case',
      'default',
      'break',
      'return',
      'void',
      'setup',
      'loop',
      'Serial',
      '.',
      'print',
      '#define',
      '\n',
      'sizeof',
      'unsigned',
      'const',
      'static',
      '++',
      '--',
      '/*',
      '*/',
      '//',
      '\\',
      '#',
    ];
    for (let i = 0; i < 300; i++) {
      const n = 1 + Math.floor(random.next() * 60);
      let src = '';
      for (let k = 0; k < n; k++) src += pieces[Math.floor(random.next() * pieces.length)] + ' ';
      expect(() => compileProgram(src)).not.toThrow();
    }
  });
});

describe('exported lists', () => {
  it('lists every diagnostic code once', () => {
    expect(new Set(DIAGNOSTIC_CODES).size).toBe(DIAGNOSTIC_CODES.length);
    expect(new Set(UNSUPPORTED_FEATURES).size).toBe(UNSUPPORTED_FEATURES.length);
  });
});
