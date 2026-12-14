import type { Span } from './diagnostics';
import type { Scalar, ValueType } from './types';

/** The syntax tree the parser builds. Positions are kept for diagnostics. */

export type BinaryOp =
  | '+'
  | '-'
  | '*'
  | '/'
  | '%'
  | '&'
  | '|'
  | '^'
  | '<<'
  | '>>'
  | '=='
  | '!='
  | '<'
  | '>'
  | '<='
  | '>='
  | '&&'
  | '||';

export type AssignOp = '=' | '+=' | '-=' | '*=' | '/=' | '%=' | '&=' | '|=' | '^=' | '<<=' | '>>=';

export type Expr =
  | { readonly kind: 'number'; readonly span: Span; readonly value: number; readonly type: Scalar }
  | { readonly kind: 'string'; readonly span: Span; readonly value: string }
  | {
      readonly kind: 'name';
      readonly span: Span;
      readonly name: string;
      /** `&name` as a library method's out-parameter (`getRawData(&r, &g, &b, &c)`, #237). */
      readonly ref?: true;
    }
  | {
      readonly kind: 'member';
      readonly span: Span;
      /** The object's name: `Serial`, or a library object (`s` in `s.attach`); '' when `value` is set. */
      readonly object: string;
      readonly property: string;
      /** Any other value a method is called on: `s.substring(0, 2).toInt()` (ADR-0068). */
      readonly value?: Expr;
    }
  | { readonly kind: 'index'; readonly span: Span; readonly array: Expr; readonly index: Expr }
  | { readonly kind: 'call'; readonly span: Span; readonly callee: Expr; readonly args: Expr[] }
  | {
      readonly kind: 'unary';
      readonly span: Span;
      readonly op: '-' | '+' | '!' | '~';
      readonly operand: Expr;
    }
  | {
      readonly kind: 'update';
      readonly span: Span;
      readonly op: '++' | '--';
      readonly prefix: boolean;
      readonly target: Expr;
    }
  | {
      readonly kind: 'binary';
      readonly span: Span;
      readonly op: BinaryOp;
      readonly left: Expr;
      readonly right: Expr;
    }
  | {
      readonly kind: 'assign';
      readonly span: Span;
      readonly op: AssignOp;
      readonly target: Expr;
      readonly value: Expr;
    }
  | {
      readonly kind: 'conditional';
      readonly span: Span;
      readonly test: Expr;
      readonly then: Expr;
      readonly otherwise: Expr;
    }
  | { readonly kind: 'cast'; readonly span: Span; readonly type: Scalar; readonly operand: Expr }
  | { readonly kind: 'sizeofType'; readonly span: Span; readonly type: Scalar }
  | { readonly kind: 'sizeofExpr'; readonly span: Span; readonly operand: Expr }
  | { readonly kind: 'comma'; readonly span: Span; readonly left: Expr; readonly right: Expr };

export interface TypeSpec {
  readonly type: ValueType;
  /** A Built-in library class (`Servo`): `type` is then unused (ADR-0062). */
  readonly className?: string;
  /** A library value type with methods (`DateTime`, #241): `type` holds its value. */
  readonly valueClass?: string;
  readonly isConst: boolean;
  readonly isStatic: boolean;
  readonly span: Span;
  /** A library array type's size (`DeviceAddress` is 8 bytes, #238). */
  readonly fixedLength?: number;
}

export interface Declarator {
  readonly name: string;
  readonly span: Span;
  /** Present for arrays: the size expression, or null for `[]`. */
  readonly arraySize?: Expr | null;
  /** The second size of a two-dimensional array (`char keys[4][3]`), as a keypad's key map needs. */
  readonly arrayCols?: Expr;
  readonly init?: Expr;
  /** `{ … }` initialiser list. */
  readonly initList?: Expr[];
  /** A two-dimensional array's `{ {…}, {…} }` initialiser: one list for each row. */
  readonly initRows?: Expr[][];
  readonly initSpan?: Span;
  /** A library object's constructor arguments: `DHT dht(2, DHT22);` (ADR-0062). */
  readonly ctorArgs?: Expr[];
}

export interface VarDecl {
  readonly kind: 'var';
  readonly span: Span;
  readonly spec: TypeSpec;
  readonly declarators: Declarator[];
}

export interface Param {
  readonly name: string;
  readonly span: Span;
  readonly type: Scalar;
  readonly isArray: boolean;
  readonly isConst: boolean;
  /** A library value type with methods (`DateTime t`, #241). */
  readonly valueClass?: string;
}

export interface FunctionDecl {
  readonly kind: 'function';
  readonly span: Span;
  readonly name: string;
  readonly nameSpan: Span;
  readonly returnType: ValueType;
  readonly params: Param[];
  /** null for a prototype (`void f(int);`). */
  readonly body: Block | null;
  readonly endSpan: Span;
}

export interface Block {
  readonly kind: 'block';
  readonly span: Span;
  readonly body: Stmt[];
}

export type Stmt =
  | Block
  | VarDecl
  | { readonly kind: 'expr'; readonly span: Span; readonly expr: Expr }
  | { readonly kind: 'empty'; readonly span: Span }
  | {
      readonly kind: 'if';
      readonly span: Span;
      readonly test: Expr;
      readonly then: Stmt;
      readonly otherwise: Stmt | null;
    }
  | { readonly kind: 'while'; readonly span: Span; readonly test: Expr; readonly body: Stmt }
  | { readonly kind: 'doWhile'; readonly span: Span; readonly test: Expr; readonly body: Stmt }
  | {
      readonly kind: 'for';
      readonly span: Span;
      readonly init: Stmt | null;
      readonly test: Expr | null;
      readonly update: Expr | null;
      readonly body: Stmt;
    }
  | { readonly kind: 'switch'; readonly span: Span; readonly test: Expr; readonly body: Stmt[] }
  | { readonly kind: 'case'; readonly span: Span; readonly test: Expr }
  | { readonly kind: 'default'; readonly span: Span }
  | { readonly kind: 'break'; readonly span: Span }
  | { readonly kind: 'continue'; readonly span: Span }
  | { readonly kind: 'return'; readonly span: Span; readonly value: Expr | null };

/** `#include <Name.h>`: makes a Built-in library available (ADR-0062). */
export interface IncludeDecl {
  readonly kind: 'include';
  readonly span: Span;
  readonly name: string;
}

export type TopLevel = VarDecl | FunctionDecl | IncludeDecl;
