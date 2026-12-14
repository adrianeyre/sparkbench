---
status: accepted
---

# Shift registers are edge-driven blocks, and muxes and level shifters are MOSFET switches

Issue #245 adds the 74HC595 (serial in, parallel out) and 74HC165 (parallel in, serial out) shift registers, the CD4051 8-channel and 74HC4067 16-channel analog multiplexers, and a TXS0108-style 8-channel bidirectional level shifter. It also adds C's `shiftOut` and `shiftIn`. Each part is built from the closed primitive set (ADR-0005) at the level where a Program can tell the difference.

- **The shift registers are digital blocks that act on real edges.** The `shiftRegister595` and `shiftRegister165` logic models (`src/sim/shift-mux.ts`) keep their registers as state and act only on the rising edges their comparator inputs see. The behaviour programmers meet on real chips follows from that:
  - The 595's outputs hold their old byte until RCLK rises.
  - QH' carries the bit falling off the end, so chains work.
  - OE high floats the outputs, and SRCLR low clears the register.
  - The 165's QH shows bit H as soon as it loads, so a clock that idles LOW makes `shiftIn` lose that bit.

  The chip draws its quiescent current through a resistor and takes the usual 74HC supply ratings, so an over-voltage or reversed supply is a Fault.
- **The multiplexers are NMOS switches with a gate-drive decoder.** Each channel is a Level 1 MOSFET from the channel to the common Pin. An `analogMux` digital block decodes the select Pins and the INH or EN Pin, and drives the addressed switch's gate. A voltage-controlled current source into a resistor lifts the gate drive to twice the supply. That lets the switch pass the whole 0–VDD range with an on-resistance of about a hundred ohms, as the real CMOS switch does, and signals flow both ways. The CD4051's VEE Pin is the decoder's low rail.
- **The level shifter is the BSS138 circuit.** Each channel is an NMOS pass gate whose gate sits at VA, plus a 10 kΩ pull-up to each side through a PMOS that OE switches. A low on either side pulls the other side low. A high is pulled up on each side to its own supply, so the A side never sees more than VA. OE low turns off the pass gates and the pull-ups, which isolates the sides.
- **`shiftOut` and `shiftIn` are host calls that make real Pin edges.** Each bit is a data write, a clock high and a clock low, 4 µs apart. The call sleeps between edges as `pulseIn` does, so the chip sees each edge in simulated time. MicroPython has no `shiftOut`, so Python bit-bangs with `machine.Pin`, as its users do. Python also gets mcauser's `sr_74hc595_bitbang` driver on every MicroPython board, and gpiozero's `DigitalOutputDevice` and `DigitalInputDevice` on the Pi-style computer.
- **The solver limits a reversed MOSFET the ngspice way.** Bidirectional switches spend half their time with drain and source swapped. The Newton step limit used to clamp `vds` at −0.5 V. It now limits `vgd` and `vds` in reverse mode as ngspice's `mos1load` does, so such a switch converges in either direction. Forward-mode limiting is unchanged.

Considered:
- A single "analog mux" primitive. Rejected: it would add to the closed primitive set and would not show the on-resistance.
- Resistor switches whose resistance a block sets. Rejected: no primitive is a block-controlled resistor, and a MOSFET is what the real chip uses.
- Making `shiftOut` set the chip's register directly. Rejected: it would skip the edges that chaining, latching and the 165's first-bit trap depend on.

## Consequences

- The 74HC4067 and TXS0108 are modules with two header rows 0.7 in apart, so they straddle the breadboard as the Pico does.
- `shiftOut` on a board takes 24 instruction times per byte. That is close to an Uno's real speed, and a Program that sends many bytes slows down as on hardware.
- MOSFET reverse-mode limiting applies to every MOSFET. Forward circuits solve as before.
- Wiring-mistake Diagnoses (ADR-0063) cover:
  - an enable Pin tied the wrong way
  - a 595 held clear
  - a chain fed from QH rather than QH', or a 165 chain fed from Q̄H
  - no common ground between a chip and its board
  - a level shifter with VA above VB
