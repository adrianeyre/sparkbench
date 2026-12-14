/**
 * The interpreter's instruction set. A function's code is a flat array of
 * numbers: an opcode followed by its operands. Values live on one memory
 * array: globals first, then each call's frame (parameters, locals) with its
 * operand stack on top. Comments give operands and the stack effect.
 */

/** line — a statement starts: count one instruction, check the budget. */
export const STMT = 1;
/** value — push a 32-bit integer constant. */
export const PUSH = 2;
/** index — push a constant from the program's pool. */
export const PUSHK = 22;
export const POP = 3;
export const DUP = 4;
/** addr — push a global. */
export const LOADG = 5;
/** addr — store the top into a global, keeping it. */
export const STOREG = 6;
/** addr — store the top into a global and pop it. */
export const STOREGP = 7;
/** offset — push a local. */
export const LOADL = 8;
export const STOREL = 9;
export const STORELP = 10;
/** offset — push the absolute address of a local. */
export const LADDR = 11;
/** base length — [index] → [address] of a global array element (bounds-checked). */
export const IDXG = 12;
/** offset length — [index] → [address] of a local array element. */
export const IDXL = 13;
/** offset — [index] → [address] of an element of an array parameter (base, length in the frame). */
export const IDXP = 14;
/** [address] → [value]. */
export const LOADA = 15;
/** [address value] → [value], storing it. */
export const STOREA = 16;
/** [address value] → [], storing it. */
export const STOREAP = 17;
/** offset length — zero a range of the frame (a local array). */
export const ZEROL = 18;
/** addr delta conv mode — ++/-- on a global. mode: 0 push nothing, 1 push new, 2 push old. */
export const INCG = 19;
/** offset delta conv mode — ++/-- on a local. */
export const INCL = 20;
/** delta conv mode — [address] → ++/-- on an element. */
export const INCA = 21;

// Conversions of the top value (see types.ts `convert`).
export const CV_BOOL = 30;
export const CV_CHAR = 31;
export const CV_BYTE = 32;
export const CV_INT = 33;
export const CV_UINT = 34;
export const CV_LONG = 35;
export const CV_ULONG = 36;
export const CV_FLOAT = 37;

// Arithmetic on [a b] → [result]. Integer results are wrapped by a following CV_*.
export const ADD = 40;
export const SUB = 41;
/** Exact product (16-bit operands, or floats). */
export const MUL = 42;
/** 32-bit wrapping product (signed result). */
export const MULL = 43;
/** Integer division, truncating; division by zero is a runtime error. */
export const DIV = 44;
export const FDIV = 45;
export const MOD = 46;
export const BAND = 47;
export const BOR = 48;
export const BXOR = 49;
/** width — shift left. */
export const SHL = 50;
/** width signed — shift right. */
export const SHR = 51;
/** [a] → [-a]. */
export const NEG = 52;
/** [a] → [~a]. */
export const BNOT = 53;
/** [a] → [a == 0]. */
export const NOT = 54;
export const EQ = 55;
export const NE = 56;
export const LT = 57;
export const GT = 58;
export const LE = 59;
export const GE = 60;
/** [a b] → [min]. */
export const MIN = 61;
export const MAX = 62;
/** [a] → [|a|] (wrap with CV_*). */
export const ABS = 63;
/** [x low high] → [x clamped]. */
export const CONSTRAIN = 64;
export const SWAP = 65;

// Control flow.
/** target */
export const JMP = 70;
/** target — pop; jump if zero. */
export const JZ = 71;
/** target — pop; jump if not zero. */
export const JNZ = 72;
/** target — jump if the top is zero (keeping it), else pop. */
export const JZK = 73;
/** target — jump if the top is not zero (keeping it), else pop. */
export const JNZK = 74;
/** constant target — if the top equals the pooled constant, pop and jump. */
export const CASE = 75;
/** function — call a user function; its arguments are on the stack. */
export const CALL = 76;
/** [value] — return a value. */
export const RET = 77;
export const RETV = 78;
/** Count one instruction (a built-in written inline, such as `min`). */
export const CHARGE = 79;

// Built-ins (each counts one instruction).
export const PINMODE = 90;
export const DWRITE = 91;
export const DREAD = 92;
export const AWRITE = 93;
export const AREAD = 94;
export const DELAY = 95;
export const DELAYUS = 96;
export const MILLIS = 97;
export const MICROS = 98;
export const MAP = 99;
export const SQRT = 100;
export const POW = 101;
export const SIN = 102;
export const COS = 103;
/** [max] → [random] */
export const RANDOM1 = 104;
/** [min max] → [random] */
export const RANDOM2 = 105;
export const RANDSEED = 106;
/** port — [baud] → []: `Serial.begin` on serial port `port` (0 is `Serial`). */
export const SBEGIN = 107;
/**
 * kind newline target — [value] → []. kind: PRINT_* below. target: where the
 * text goes, `-1 - port` for a serial port (−1 is `Serial`) or a library
 * object's number (`display.print`).
 */
export const PRINT = 108;
/** kind newline target — [value format] → []: a base for integers, decimal places for floats. */
export const PRINTF = 109;
/** string newline target — print a string literal. */
export const PRINTS = 110;

/**
 * call — a library method or a host function (`tone`, `pulseIn`), described by
 * the program's `hostCalls[call]`: [args…] → [] or [result].
 */
export const HOSTCALL = 111;

/** string — push the String handle of a string literal (ADR-0068). */
export const SLIT = 112;
/** kind hasFormat — [value (format)] → [String]: `String(x)`, text as `print` writes it. */
export const TOSTR = 113;
/** [String String] → [String]: joined. */
export const STRCAT = 114;
/** [String String] → [0 or 1]: whether the texts are equal. */
export const STREQ = 115;
/** method argCount — [String args…] → [result]: a String method, STR_* below. */
export const STRFN = 116;
/** on — `interrupts()` (1) or `noInterrupts()` (0): whether pin interrupt handlers may run (#225). */
export const IRQ = 117;

export const PRINT_SIGNED = 0;
export const PRINT_UNSIGNED = 1;
export const PRINT_FLOAT = 2;
export const PRINT_CHAR = 3;
export const PRINT_STRING = 4;

/** String methods for `STRFN` (ADR-0068). */
export const STR_LENGTH = 0;
export const STR_CHAR_AT = 1;
export const STR_INDEX_OF = 2;
export const STR_LAST_INDEX_OF = 3;
export const STR_SUBSTRING = 4;
export const STR_TO_INT = 5;
export const STR_TO_FLOAT = 6;
export const STR_EQUALS = 7;
export const STR_EQUALS_IGNORE_CASE = 8;
export const STR_STARTS_WITH = 9;
export const STR_ENDS_WITH = 10;
export const STR_TRIM = 11;
export const STR_TO_UPPER = 12;
export const STR_TO_LOWER = 13;
export const STR_REPLACE = 14;
