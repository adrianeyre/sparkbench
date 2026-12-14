---
status: proposed
---

# Interrupt handlers run between statements, at the edge's simulated time

Rotary encoders, flow sensors, IR decoding and many sample Programs need pin interrupts and timers (#225): `attachInterrupt` in C, `Pin.irq`, `machine.Timer` and `micropython.schedule` in MicroPython, and gpiozero's `when_pressed` callbacks. Both interpreters run a Program in slices on simulated time (ADR-0008, ADR-0061), running ahead of the solver by up to one instruction budget, and the solver locates each input edge exactly (ADR-0014). We run a handler like this:

- The board watches the Pin (`watchPin`) and, at the edge, asks the machine for the handler (`interrupt(source, handler)`), then runs the Program at once at the edge's time. Timers do the same from a `wake` at their time (`at`).
- The main code is suspended where its last slice ended. Every slice already ends at a point the machine can resume from (between statements, at a `delay` or `time.sleep`, or at a read or `pulseIn` that runs again), so the handler always runs between statements. It runs to completion (over several slices if it is long), and then the slice ends.
- The handler's clock starts at the edge, or where the main code's clock has got to if a busy slice ran ahead of the solver. A `delay` or `sleep` it interrupted still ends when it was due.
- Handlers never nest. A request while one runs waits, and a source (an interrupt number, a Pin's IRQ, a Timer) already waiting isn't queued twice, like a chip's interrupt flag. C's `noInterrupts()` holds requests until `interrupts()`.
- Pins that can interrupt come from the board's profile (`interruptPins`; AVRs number them INT0, INT1 …), so the Uno-style board allows 2 and 3 only and an ESP32 or Pico any GPIO. A Pin that can't is a runtime error naming it, not the real core's silent `NOT_AN_INTERRUPT`.
- An uncaught exception in a Python handler stops the Program; the main code's `try` can't catch it. MicroPython IRQs and timers still run after the Program's last line.
- `watchPin` and `at` are hooks for Built-in libraries and Python modules too (`BoardHost`, `PythonHost`), so an IR receiver library or a pulse counter gets each edge's exact time without polling.

Considered: running the handler at the start of the next slice only (late by up to a `delay`, wrong for counting fast pulses); stepping the interpreter in lock-step with the solver so an edge could land mid-batch (exact, but one solver event per instruction would make every busy `loop()` many times slower); running handlers inside the edge's own `update` call with their own machine state (handlers could then interleave with a half-finished statement, and C would need a second stack).

## Consequences

- During a busy `loop()` (no `delay`), a handler can start up to one budget (about 1 ms) after its edge, after the statements the batch already ran. With a `delay` or `sleep` in the main code it starts at the edge (plus a microsecond per statement, as everywhere).
- `volatile` changes nothing here: every variable is read from memory each time. Programs should still use it, for real boards.
- A `delay` or `sleep` inside a handler holds up the main code too, as it would on a real chip.
