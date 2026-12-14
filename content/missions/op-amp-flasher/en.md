<!-- Mission 68. Words only: the circuit and checks are in op-amp-flasher.json. -->

## title

Op-amp flasher

## summary

Feedback and a capacitor make an op-amp flip back and forth by itself.

## complete

Your op-amp flashes the LED by itself. The capacitor charges towards the output. When it passes the threshold, the output flips, and the capacitor heads the other way. Round and round it goes.

## step:add-hysteresis

Add a **resistor** from the output (pin 1) to the + input (pin 3). Set it to 10 kΩ. This is **positive feedback**: it pushes the output further the way it is already going.

## step:add-capacitor

Add a **capacitor** from the − input (pin 2) to the black wire. Its + leg goes to pin 2. Set its **Capacitance** to 10 µF. Press **Run** and watch the LED flash.

## hint:needs-op-amp

The op-amp is missing. Drag a dual op-amp (LM358) back onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-positive-feedback

Put a 10 kΩ resistor between the op-amp’s output (pin 1) and its + input (pin 3).

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:capacitor-not-on-input

The capacitor must go from the − input (pin 2) to the − side, with its + leg at pin 2.

## hint:keep-running

Keep it running for a few seconds to see it flash.

## hint:never-on

The LED never lights. Check the capacitor is 10 µF, not bigger, and keep the Circuit running.

## hint:never-off

The LED never goes out. Check the capacitor goes from pin 2 to the black wire.

## deeper:relaxation-oscillator

This is a **relaxation oscillator**. The three 10 kΩ resistors set the + input to one of two levels, about 3 V or 6 V, depending on the output. The capacitor charges through 47 kΩ until it crosses that level, then the output flips and the level jumps. A bigger capacitor or resistor makes it flash more slowly.
