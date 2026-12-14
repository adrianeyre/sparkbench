# model

The circuit model: the single source of truth for what is on the bench. It is layout-first, with nets derived from the layout ([ADR-0004](../../docs/architectural-decision-record/0004-layout-first-circuit-model.md)), and every change goes through a command ([ADR-0007](../../docs/architectural-decision-record/0007-command-based-model-mutation.md)). Serialisation and the versioned save/share format live here too.

Plain TypeScript only: no Svelte runes or stores, no three.js and no DOM. It must run in Node and inside the solver worker.

`schematic/` and `pcb/` lay out the Schematic (#82) and the illustrative PCB (#116) from the derived netlist: pure, deterministic functions, never stored ([ADR-0036](../../docs/architectural-decision-record/0036-schematic-and-pcb-are-derived-views.md)).
