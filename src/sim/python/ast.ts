import type { Span } from '../mcu/diagnostics';

/** The syntax tree of a Python-subset Program (ADR-0061). Every node has its source span. */

export type BinaryOp = '+' | '-' | '*' | '/' | '//' | '%' | '**' | '<<' | '>>' | '&' | '|' | '^';

export type CompareOp = '<' | '>' | '<=' | '>=' | '==' | '!=' | 'in' | 'not in' | 'is' | 'is not';

export interface FPart {
  readonly expr: Expr;
  readonly conversion?: 'r' | 's';
  /** The format spec after `:`, itself possibly holding `{…}` fields. */
  readonly spec?: Expr;
}

export type Expr = Span &
  (
    | { readonly kind: 'int'; readonly value: bigint }
    | { readonly kind: 'float'; readonly value: number }
    | { readonly kind: 'str'; readonly value: string }
    | { readonly kind: 'bytes'; readonly value: string }
    | { readonly kind: 'fstr'; readonly parts: readonly (string | FPart)[] }
    | { readonly kind: 'const'; readonly value: boolean | null }
    | { readonly kind: 'name'; readonly name: string }
    | { readonly kind: 'list'; readonly items: readonly Expr[] }
    | { readonly kind: 'tuple'; readonly items: readonly Expr[] }
    | { readonly kind: 'binary'; readonly op: BinaryOp; readonly left: Expr; readonly right: Expr }
    | { readonly kind: 'unary'; readonly op: '-' | '+' | '~' | 'not'; readonly operand: Expr }
    | {
        readonly kind: 'bool';
        readonly op: 'and' | 'or';
        readonly left: Expr;
        readonly right: Expr;
      }
    | {
        readonly kind: 'compare';
        readonly first: Expr;
        readonly ops: readonly CompareOp[];
        readonly rest: readonly Expr[];
      }
    | { readonly kind: 'ifexp'; readonly test: Expr; readonly body: Expr; readonly orelse: Expr }
    | {
        readonly kind: 'call';
        readonly func: Expr;
        readonly args: readonly Expr[];
        readonly keywords: readonly { readonly name: string; readonly value: Expr }[];
      }
    | { readonly kind: 'attr'; readonly object: Expr; readonly name: string }
    | { readonly kind: 'index'; readonly object: Expr; readonly index: Expr }
    | {
        readonly kind: 'slice';
        readonly object: Expr;
        readonly lower: Expr | null;
        readonly upper: Expr | null;
        readonly step: Expr | null;
      }
  );

export interface Param {
  readonly name: string;
  readonly default: Expr | null;
}

export interface Handler extends Span {
  /** The exception class (or a tuple of them), or null for a bare `except:`. */
  readonly type: Expr | null;
  readonly name: string | null;
  readonly body: readonly Stmt[];
}

export type Stmt = Span &
  (
    | { readonly kind: 'expr'; readonly expr: Expr }
    | { readonly kind: 'assign'; readonly targets: readonly Expr[]; readonly value: Expr }
    | {
        readonly kind: 'augassign';
        readonly target: Expr;
        readonly op: BinaryOp;
        readonly value: Expr;
      }
    | {
        readonly kind: 'if';
        readonly test: Expr;
        readonly body: readonly Stmt[];
        readonly orelse: readonly Stmt[];
      }
    | { readonly kind: 'while'; readonly test: Expr; readonly body: readonly Stmt[] }
    | {
        readonly kind: 'for';
        readonly target: Expr;
        readonly iter: Expr;
        readonly body: readonly Stmt[];
      }
    | { readonly kind: 'break' }
    | { readonly kind: 'continue' }
    | { readonly kind: 'pass' }
    | { readonly kind: 'return'; readonly value: Expr | null }
    | {
        readonly kind: 'def';
        readonly name: string;
        readonly params: readonly Param[];
        readonly body: readonly Stmt[];
        /** Names assigned in the body (its locals), less those declared `global`. */
        locals: ReadonlySet<string>;
      }
    | { readonly kind: 'global'; readonly names: readonly string[] }
    | {
        readonly kind: 'try';
        readonly body: readonly Stmt[];
        readonly handlers: readonly Handler[];
        readonly orelse: readonly Stmt[];
        readonly finally: readonly Stmt[];
      }
    | { readonly kind: 'raise'; readonly exception: Expr | null }
    | {
        readonly kind: 'import';
        readonly names: readonly { readonly module: string; readonly alias: string | null }[];
      }
    | {
        readonly kind: 'from';
        readonly module: string;
        readonly names: readonly { readonly name: string; readonly alias: string | null }[];
      }
    | { readonly kind: 'assert'; readonly test: Expr; readonly message: Expr | null }
    | {
        readonly kind: 'with';
        /** Each context manager and the name (or other target) `as` binds its `__enter__` value to. */
        readonly items: readonly { readonly context: Expr; readonly target: Expr | null }[];
        readonly body: readonly Stmt[];
      }
  );

export interface Module {
  readonly body: readonly Stmt[];
  /** Modules the Program imports. */
  readonly imports: readonly string[];
}
