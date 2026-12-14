---
status: accepted
---

# Programs hold several files; Python boards keep a REPL after main.py

Learners on real MicroPython boards split code into modules (`import mylib`) and poke at the board from the REPL once `main.py` ends. A Program was one string (`Component.program`). It becomes an ordered list of named files, one of which is the entry file (`main.py`, or `main.cpp` for C). This is a save-format change: `CURRENT_VERSION` is bumped and the migration turns every existing single-text Program into one entry file with the same text, so old share links and saves open unchanged. A Program with only its entry file is saved in the old compact shape to keep share links short (ADR-0023).

On boards running Python, when the entry file finishes or is stopped with an error, the Run keeps going and the Serial monitor becomes a REPL for that board: each line typed is run in the Program's global scope, with `help()` and the Program's own modules importable.

Considered: a single file with `# file:` separators (simpler storage, but unlike every real tool); a REPL only, without files (leaves module imports out).

## Consequences

- C Programs have several files too (#255): `main.cpp` and the other `.cpp` files are compiled together as one program, and `#include "name.h"` brings in one of the Program's files where it is written, once.
- The Flow chart and running-line highlight (ADR-0070) follow whichever file is running.

## Implementation (#224, #255)

- `Component.program` is a `ProgramSource`: plain text (the entry file alone, the compact shape) or a list of `{ name, text }`, the entry file first. `setProgram` stores a one-file list as text, so a one-file Program saves and shares exactly as in version 7. `src/model/definitions/program-files.ts` has the helpers (`programFiles`, `entryFileName`, `compactProgram`, `fileNameProblem` …); the v7 → v8 migration changes nothing.
- Inside the compilers a line also says its file: a **Program line** is `file × 1,000,000 + line` (`src/sim/mcu/files.ts`), so the entry file's lines are unchanged and nothing between parsing and running needed to know about files. Diagnostics, runtime errors (`file` on the error message), the running line (`file` and `entryFile` in the block's report) and the Flow chart (`file` on a chart) are turned back into a file and a line at the edges.
- Python: each module runs once on first import, in its own globals (a function keeps the globals it was defined in). The REPL is a mode of the same machine: once the Program ends or fails, typed lines are queued, echoed after a `>>> ` or `... ` prompt, and run as Program code (so they can sleep and drive Pins) in the entry file's globals; an expression's `repr` is printed and errors are printed as a traceback instead of stopping the Run. Its text is the board's own output, in English, as a real board prints it.
- C: the lexer brings in an included Program file's tokens in place, with one set of `#define`s for the whole Program; the compiler already declared every function first, so a header's prototypes and a definition in another `.cpp` file are one function.
