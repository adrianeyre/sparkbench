<!-- Mission 210. Words only: the circuit and checks are in pick-a-schmitt-inverter.json. -->

## title

Pick a Schmitt inverter

## summary

Any Schmitt inverter, a resistor and a capacitor make a steady flasher.

## complete

The Schmitt inverter makes a clock. The capacitor charges through the resistor until the gate flips, then empties through it until the gate flips back. The 74HCT14, the 74LS14 and the CD40106 all do this.

## step:add-chip

A yellow **LED** is ready on the output of the gate. Add a **Schmitt inverter** chip across the middle gap, by the LED. Any one will do: a 74HCT14, a 74LS14 or a CD40106.

## step:add-timing

Add a 47 kΩ **resistor** from the gate’s output back to its input. Then add a 10 µF **capacitor** from the input to the − side, with its + leg on the input. Press **Run** and watch the LED flash.

## hint:needs-gate

Drag the Schmitt inverter chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:cap-not-on-input

The capacitor’s + leg must join the gate’s input (Pin 1).

## hint:cap-minus

The capacitor’s − leg must join the − side.

## hint:keep-running

Keep it running for a couple of seconds so you can see it flash.

## hint:never-on

The LED has not come on. Check which way round it is, and that the chip has power.

## hint:never-off

The LED stays on. Is the capacitor set to 10 µF and the resistor to 47 kΩ, and does the resistor join the output to the input?

## deeper:hysteresis

Each Schmitt gate has two switching levels, with a gap between them. That gap stops the output chattering. It is what lets one gate, one resistor and one capacitor make a clean beat. Bigger values give a slower flash.
