---
status: accepted
---

# A family of generic look-alike boards, some sitting on the Bench

Extends [ADR-0039](0039-microcontroller-board-is-a-component-with-its-program.md). Learners meet real boards (Uno, Nano, Mega, ESP32, NodeMCU, Pico, Blue Pill and Raspberry Pi 4), so Sparkbench offers a look-alike of each. Each one has the real pinout, chip part number and Logic voltage, but no logos or trademarked names: "Uno-style board (ATmega328P)", "Pi-style single-board computer". Chip part numbers are allowed, as they are for transistors and regulators. The existing board becomes the Nano-style board and keeps its definition id, so every save, share link and Mission still opens.

Boards that straddle a breadboard on real benches (Nano-, ESP32 DevKit-, Pico-, Blue Pill- and NodeMCU-style) do the same here. The Uno-, Mega- and Pi-style boards are too wide, so they sit on the Bench beside the breadboard, as other Components can, and Wires plug into their header sockets or header pins. All of them are still Component definitions, as ADR-0039 decided. The Pi-style board is a Single-board computer, not a Microcontroller board: it runs one Python Program from power-up after a short pretend boot, with no operating system to explore.

A 3.3 V board's Pin that is driven above its Logic voltage raises a Fault and is damaged for the rest of the Run ([ADR-0016](0016-damage-belongs-to-the-run.md)); the rest of the board keeps working.

## How it is built

- **One builder, seven boards.** Each board is a `BoardProfile` (chip, clock, memory, Logic voltage, ADC bits, which Pins have PWM or an ADC, pin-name constants, on-board LED, serial ports) plus header rows, turned into a Component definition by `defineBoard`. The board comparison in the Library and each board's datasheet are read from these definitions, never written twice ([ADR-0027](0027-datasheets-derived-from-definitions.md)). The 3D model is built from the same definition.
- **Boards on the Bench.** A definition with `mount: 'bench'` is placed at a Bench position instead of in Holes, keeps clear of Boards and other parts, and its header Pins are Wire ends. Keyboard placement starts at the nearest free spot; the Hole cursor steps off the edge of the breadboard onto a header and along it, so placing and wiring need no pointer ([ADR-0028](0028-keyboard-focus-and-touch-input-on-the-bench.md)). A Ghost hint can show a board on the Bench and a Wire to one of its header Pins.
- **Board features** are named boxes in the definition (chip, regulator, crystal, USB socket, reset button, headers …), each with a name and purpose message. F steps through them on the selected board, the Library's 3D view labels them, and the board Quizzes ask for them and rebuild the board from them.
- **Serial between boards** is bit-level: a board's `Serial` send Pin is driven low and high for each start, data and stop bit at the baud rate `Serial.begin` set, and its receive Pin is sampled in the middle of each bit, so a Wire, a level shifter or a wrong baud rate behaves as it would for real. Only the `Serial` port has Pins for now.
- **The level shifter** is the #175 Component (four BSS138-style N-channel MOSFET channels with 10 kΩ pull-ups on each side), solved like any other Component; the "5 V meets 3.3 V" Mission wires a board to it.
- **Two kinds of Bench Component.** A board has headers (`headers: 'sockets' | 'pins'`) and keeps clear of the Boards and other boards; a household Component (#192) has screw terminals and may go anywhere on the Bench. Both use `mount: 'bench'`.
- The Pi-style single-board computer and its Python Missions are left to a later change (#212).

## Considered options

- **Real brand names and logos.** Rejected: trademarks, and Sparkbench has stayed unbranded since #99.
- **One generic board with a "logic voltage" Setting.** Rejected: the boards differ in pin count, layout, ADC resolution and buses, and learning to tell them apart is the point.
