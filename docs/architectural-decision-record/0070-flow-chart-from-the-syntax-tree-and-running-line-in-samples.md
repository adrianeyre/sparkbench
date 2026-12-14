---
status: proposed
---

# The Flow chart is drawn from the syntax tree, and the running line travels in the samples

The Code panel's Flow chart (#189) shows a Program's decisions and actions and lights up the block that is running during a Run. We build it from the Program's syntax tree, not from hand-written charts, into a small language-neutral model (`src/sim/flowchart/types.ts`: action, jump and decision blocks with labelled branches, one chart per function). `buildCFlow` builds it for the C subset; a Python builder (#177) only has to produce the same model. A Program that doesn't compile gets no chart; its first compile error is shown instead, so the chart and the Problems list agree. A call to one of the Program's own functions is a block that opens, in place, to that function's chart. A function already open around the call is not opened again, and calls nest at most 16 deep, so a recursive Program can't open forever.

The interpreter already marks each statement with its line ([ADR-0008](0008-microcontroller-c-subset-interpreter.md)). The microcontroller's digital block adds that line to the state it reports, `{ running, line, entryLine }`, where `entryLine` is the line in `setup` or `loop` that leads to it (the call into a user function, or the line itself). That state is already in every sample a snapshot carries ([ADR-0014](0014-event-driven-mixed-signal.md), [ADR-0015](0015-simulation-decoupled-from-rendering.md)), so the worker protocol doesn't change, the line keeps step with Time scale, Pause and Step, and there is no extra message. The page highlights, in each chart on show, the block whose statement starts on the running line; in `setup` and `loop`, while a user function runs, the call at `entryLine` is highlighted too, so the highlight is visible whether or not that function's chart is open. When two statements share a line, the first in document order is the block, so a line maps to exactly one block.

Each highlight is held for at least 150 ms (`HeldValue`) so it can be followed at real-time speed, when the running line can change thousands of times a second. The highlight is a thicker edge, a tinted fill and the word "Running", and its fill fades only when motion isn't reduced.

## Considered options

- **A new `line` message from the worker.** Rejected: it would duplicate what snapshots already deliver at the display rate, and it would need its own pacing.
- **The whole call stack in the report.** Rejected for now: reports are flat numbers, and `line` with `entryLine` covers a chart whose calls are closed or opened one level deep. Deeper open calls highlight by line alone.
- **Drawing the chart as SVG with a graph layout.** Rejected: nested HTML lists of buttons give every block a text equivalent and keyboard focus for free, reflow at phone width, and need no layout library.

## Consequences

- The Flow chart, its builder and the C-subset parser it uses are lazy (`FlowChartView` chunk, sharing the `mcu` chunk); only the tab and its messages are in the entry.
- A Python Program needs a builder producing `ProgramFlow` and its interpreter to report `line` and `entryLine` the same way.
