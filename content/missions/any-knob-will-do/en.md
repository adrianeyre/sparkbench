<!-- Mission 304. Words only: the circuit and checks are in any-knob-will-do.json. -->

## title

Any knob will do

## summary

Knobs come in many shapes. Any of them can dim an LED.

## complete

The knob changed the resistance, and the LED got brighter. A panel knob, a trimmer, a slide, a thumbwheel and a multiturn trimmer all work the same way inside. They differ in how you turn them and how finely.

## step:add-safety

Add a **resistor** with one leg in an empty column and one in the LED’s long-leg column. Set its **Resistance** to 330 Ω. It keeps the LED safe.

## step:add-knob

Add any **potentiometer**. A **panel potentiometer** is a good start. A **trimmer**, **slide**, **multiturn trimmer** or **thumbwheel** will do too. Put its first leg in the red wire’s column. Put its middle leg (the wiper) and its last leg in the resistor’s free column. Set its **Resistance** to 1 kΩ. Press **Run**. Then set **Knob position** to 0 for full brightness.

## hint:needs-safety

Drag a resistor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:safety-not-in-place

The resistor must have one leg in the LED’s long-leg column.

## hint:needs-knob

Drag a **potentiometer** from the **Parts** drawer onto the board. Any kind will do.

## hint:knob-not-in-chain

The chain must go + rail, knob, resistor, LED, − rail. Put the knob’s middle and last legs together in the resistor’s column.

## hint:bright-current

The LED isn’t at full brightness yet.

## hint:still-dim

The LED is still dim. Set **Knob position** to 0. If it gets dimmer, check the knob’s first leg is in the red wire’s column.

## deeper:knob-kinds

A **trimmer** is set once with a screwdriver. A **multiturn trimmer** takes many turns, so you can set it very finely. A **slide potentiometer** is a fader. A **thumbwheel** is a small wheel on a panel. Inside, every one is a strip of resistance with a sliding contact.
