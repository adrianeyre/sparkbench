<!-- Mission 213. Words only: the circuit and checks are in pick-a-four-input-gate.json. -->

## title

Pick a four-input gate

## summary

A four-input AND lights an LED only when all four switches are on.

## complete

The 4-input AND needs all four switches on. Four-input gates come as AND, NAND, OR and NOR, in the 74HC and the CD4000 series.

## step:add-chip

A **DIP switch** with four switches is ready, all on. Add a four-input gate chip across the middle gap. This Mission uses the AND one, the 74HC21. The CD4082 is the same gate in the 4000 series.

## step:add-led

Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run**. All four inputs are high, so the LED lights.

## hint:needs-gate

Drag the 4-input gate chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-it-should-be-on

The LED is off. Check that all four switches are on, and that the chip is the AND one (74HC21).

## deeper:unused

A 4-input gate has no spare inputs: all four must be set. On a real chip, an input left unconnected can pick up noise. Always hold every input high or low.
