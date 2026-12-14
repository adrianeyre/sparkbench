<!-- Mission 82. Words only: the circuit and checks are in schmitt-clock.json. -->

## title

Make a clock

## summary

One Schmitt NOT gate, a resistor and a capacitor make a steady beat that flashes an LED.

## complete

You made a clock. The gate charges the capacitor through the resistor until it flips, then empties it until it flips back. Every digital circuit needs a beat like this.

## step:add-capacitor

This chip holds six Schmitt NOT gates. An LED is on the first gate’s output. Add a **capacitor** from the gate’s input to the − side, + leg on the input. Set its **Capacitance** to 10 µF.

## step:add-feedback

Now add a **resistor** from the gate’s output back to its input. Set its **Resistance** to 47 kΩ. Press **Run** and watch the LED flash.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:cap-not-on-input

The capacitor’s + leg must join the gate’s input (Pin 1).

## hint:cap-minus

The capacitor’s − leg must join the − side.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer.

## hint:feedback-not-in-loop

The resistor must go from the gate’s output (Pin 2) back to its input (Pin 1). Set it between 10 kΩ and 100 kΩ, such as 47 kΩ.

## hint:keep-running

Keep it running for a couple of seconds so you can see it flash.

## hint:never-on

The LED hasn’t come on. Check which way round it is.

## hint:never-off

The LED stays on. Is the capacitor set to 10 µF, and the resistor to 47 kΩ? Big values take a long time.

## deeper:hysteresis

A Schmitt gate has two switching levels. Its output goes low when the input rises past about 3 V, but only goes high again when the input falls below about 2 V. That gap is called **hysteresis**. Without it, the gate would chatter at a single level instead of making a clean beat.
