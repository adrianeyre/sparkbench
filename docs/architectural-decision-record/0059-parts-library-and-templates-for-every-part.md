# A library of 200 more Components, built from the existing factories, with a Template for every part

Sparkbench had 113 built-in Components. Learners asked for the parts they find in kits and catalogues: more logic chips, op-amps, regulators, sensor modules, relays and so on. This adds 200 more (`src/model/definitions/library.ts`), so there are now 313. It also adds Templates until every built-in Component is used by at least one.

## Library parts are data made from the factories we already have

No library part needs a new primitive or a new kind of solver element (ADR-0005). Each one reuses a factory that an existing Component is built from, with new values, Pins or labels:

- **Passives:** resistors (including precision, power and zero-ohm links), capacitors and inductors in more values and packages.
- **Diodes and LEDs:** fixed-voltage Zeners, plain LEDs in more colours, and six-pin optocouplers.
- **Transistors:** more BJTs and Darlingtons, with all four pin orders (CBE, EBC, BCE, ECB).
- **Logic:** 74-series and 4000-series gates. Three- and four-input gates are two-input `cmosGate` blocks joined through internal nodes, and hex buffers are AND gates with their inputs joined.
- **Analogue and power:** dual and quad op-amps, comparators, timers and regulators.
- **Switches, relays and motors:** DIP switches with 2 to 8 ways, relays with different coil voltages, motors and solenoids.
- **Sensor and sound modules:** the existing module builders, with a printed label and a PCB colour.

To make this possible, the factories in `extras.ts`, `audio.ts` and `actuators.ts` are exported, and some take an optional `kind` or `look`. The two geometry changes are small: a zero-ohm link draws one black band, and sensor and sound modules print their own label.

Each library part's schematic symbol, block symbol and designator prefix come from one table, `LIBRARY_SCHEMATIC`, which `src/model/schematic/symbols.ts` spreads into its maps. The part's text (name, description, aliases and datasheet use) is in the message files like every other Component, in all 14 languages.

## Every part has a Template

`scripts/templates/specs/library-*.ts` adds 89 Templates, so there are now 209. `tests/unit/templates-content.test.ts` checks that every built-in Component appears in at least one Template, so a new part can't be added without one.

## Consequences

- The parts drawer is longer. Search (part numbers and aliases) is the main way to find a library part, and the drawer's groups stay collapsible (ADR-0054).
- Library parts behave like the part they are built from, not exactly like the real chip. For example, the MPSA13 uses the TIP122 Darlington model with its internal resistors. The datasheet text describes each part's use, not its full electrical specification.
- Every locale's messages are compiled into the entry script, so the 804 new messages in 14 languages raise the initial load from about 563 kB to about 760 kB gzipped. The size budget is now 780 kB. Loading only the active locale's messages is the follow-up that brings it back down.
- Generating all the Templates now takes several minutes, mostly because of the motor and relay circuits.
