# Custom MNA solver; ngspice only as a CI reference

We write our own Modified Nodal Analysis solver in TypeScript, running in a Web Worker, instead of shipping ngspice compiled to WebAssembly. ngspice would give proven accuracy, but it is a multi-megabyte download (hurting the <3 s load target), it is hard to step through interactively, and it gives us little access to what is going on inside, which we need for fault detection and plain-English explanations. ngspice is still used, but only offline/in CI, to produce the reference results that the 1% accuracy suite compares against. It never ships to the browser.

## Consequences

- Solver correctness is our responsibility, so the reference comparison suite is a must-have, not a nice-to-have.
- Supporting a new kind of device means changing the engine (see [ADR-0005](0005-components-from-closed-primitive-set.md)).
