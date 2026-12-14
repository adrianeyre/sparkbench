---
status: accepted
---

# Python Programs run on a second subset interpreter of our own

The Pico-style board and the Pi-style Single-board computer are programmed in Python on real hardware (MicroPython and Python), so learners expect Python there. We add a second interpreter, for a small Python subset, built the same way as the C subset (ADR-0008): it compiles once at power-up, runs inside the board's digital block in the solver worker on simulated time, and names any unsupported feature and its line in a clear error. A Program's language is fixed by its board: C on boards that take C, Python on the Single-board computer, and either on the Pico-style board.

Each board offers a fixed set of modules. On the Pico-style board these are `machine` (`Pin`, `ADC`, `PWM`, `I2C`, `UART`), `time`, `dht` and `ssd1306`, as in MicroPython. On the Single-board computer they are `gpiozero` (`LED`, `Button`, `PWMOutputDevice`, `Motor`), `serial` and `time`. Users cannot import anything else.

## Considered options

- **Running real CPython or MicroPython compiled to WebAssembly (Pyodide, the MicroPython WebAssembly port).** Rejected: several MB to download, hard to step in sync with the solver's simulated time, and its errors are not written for beginners.
- **C only on every board.** Rejected: Python is how these two boards are really used, and a Pi-style board that runs C would teach the wrong thing.

## Consequences

- Two interpreters to maintain. They share the event queue, instruction budget and serial plumbing, but not the parser.
- A Program now has a language, which the save format has to record.

## Implementation (#177)

- `src/sim/python`: a lexer and recursive-descent parser to a tree, and a tree-walking interpreter written as generators, so a Program can stop mid-statement (in `time.sleep`, a blocking `readline`, or when its instruction budget runs out) and carry on in the next slice. Integers are `bigint`, floats `number`.
- The modules are TypeScript on the board's host (`src/sim/python/modules.ts`), like the C subset's Built-in libraries (ADR-0062).
- A Component's `programLanguage` (save format version 6) records the language; absent means the board's first language, so older saves open unchanged.
- The parser and interpreter are their own lazy chunk (`python-*.js`), loaded by the code editor only for Python, with their own budget in `.size-limit.js`.
