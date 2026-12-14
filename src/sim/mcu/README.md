# sim/mcu

The microcontroller's C-subset interpreter (#98, [ADR-0008](../../../docs/architectural-decision-record/0008-microcontroller-c-subset-interpreter.md)). The language it accepts is documented for learners in [docs/microcontroller-c-subset.md](../../../docs/microcontroller-c-subset.md); keep that page in step with any change here.

Plain TypeScript with no dependencies; it imports only `../prng`. Import it through `index.ts`.

## Pipeline

1. `lexer.ts`: source → tokens. Handles comments and the preprocessor (object-like `#define` only; each use is replaced by its tokens). Caps the source at 50 000 characters.
2. `parser.ts`: tokens → syntax tree (`ast.ts`). Recursive descent; stops at the first syntax error. Nesting deeper than `MAX_DEPTH` is a `tooDeep` diagnostic, so hostile input can't overflow the JavaScript stack.
3. `compiler.ts`: type-checks with Uno sizes and conversions (`types.ts`) and emits code for each function (`opcodes.ts`). Every variable is resolved to a memory slot, and constant expressions are folded. Errors are `Diagnostic`s with a closed `code` and plain `data` (`diagnostics.ts`); the UI words them. `compileProgram` never throws.
4. `machine.ts`: a stack machine over an `Int32Array` of code and one `Float64Array` of memory (globals, then call frames). `run(now)` executes until `delay`, the instruction budget or a runtime error, so a `loop()` with no `delay` can't hang the solver worker. Its clock is simulated time only: one instruction per statement or call. `McuHost` does the electrical work. `currentLine` and `entryLine` give the running line for the Flow chart ([ADR-0070](../../../docs/architectural-decision-record/0070-flow-chart-from-the-syntax-tree-and-running-line-in-samples.md)).
5. `format.ts`: `Serial.print` text, matching the Arduino core (floats are rounded in 32-bit float, as on the Uno).

Pin interrupts (#225, [ADR-0087](../../../docs/architectural-decision-record/0087-interrupt-handlers-run-between-statements-at-the-edge.md)): `attachInterrupt(n, f, mode)` compiles `f` to its function index and hands it to the host, which watches the Pin and calls `Machine.interrupt(source, f)` at each edge. The next `run` suspends the main code where it stopped (every slice ends at a resumable point), calls the handler with a return address of -1 above whatever is on the stack, and ends the slice when it returns; a main `delay` it interrupted still ends at its time. `noInterrupts()`/`interrupts()` are the `IRQ` opcode.

Library out-parameters (#237, [ADR-0092](../../../docs/architectural-decision-record/0092-light-sensors-are-register-models-on-the-bus.md)): a `MethodSignature` with `out` types (such as `Adafruit_TCS34725.getRawData`) takes `&name` arguments. The compiler (`outCall`) emits the call with the other arguments, then one `HOSTCALL` of `Class.method#i` for each out value, converted to the variable's type and stored in it. `&` anywhere else is the "pointer" error. The parser also reads `Class::NAME` as one name (a library constant) and `Class x = Class(args);` as a declaration with constructor arguments.

Library structs (#239, [ADR-0108](../../../docs/architectural-decision-record/0108-motion-sensors-read-the-robots-pose-and-structs-are-library-objects.md)): a C struct a library fills, such as `sensors_event_t`, is a library class with no methods. Its fields are `properties` (`a.acceleration.x`) read through the host, and `&a` passes the object's number to a method that takes an `'object'` argument (`getEvent(&a, &g, &temp)`).

Value classes and casts (#241, [ADR-0109](../../../docs/architectural-decision-record/0109-time-location-and-id.md)): RTClib's `DateTime` and `TimeSpan` are numbers (seconds) in the machine, so `+`, `-` and comparisons work on them; a method on one (`now.hour()`) is the host call `DateTime.hour` with the value as its first argument. A library array field such as `rfid.uid.uidByte[i]` is `Class.path[]` (and `Class.path[]=` to store); the no-dot host calls `__DATE__` and `__TIME__` give the Run clock's build strings. A cast to a library's scoped type, `(MFRC522::StatusCode) x`, parses as a cast to `int`.

The interpreter loop writes opcodes as numbers (named in comments) so its `switch` is a jump table; `opcodes.test.ts` checks them against `opcodes.ts`.

## Tests

`language.test.ts` (types, operators, statements, built-ins), `machine.test.ts` (time, budget, determinism, host calls, runtime errors), `interrupts.test.ts` (handlers: timing, nesting, detaching), `diagnostics.test.ts` (unsupported features, syntax and other compile errors, pathological input) and `format.test.ts`. `testing.ts` has a recording `FakeHost` and helpers.
