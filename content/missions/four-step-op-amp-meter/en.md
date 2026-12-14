<!-- Mission 311. Words only: the circuit and checks are in four-step-op-amp-meter.json. -->

## title

Four-step op-amp meter

## summary

A quad op-amp compares a knob with four steps of a resistor ladder, and lights more LEDs as the knob goes up.

## complete

Your meter works. Each op-amp asks one question: is the knob above my step? The knob is at 4.5 V, above the first two steps, so two LEDs light. Turn the knob up and more join them. An LM324 or a TL074 would do this job.

## step:add-op-amp

A knob and a ladder of five 10 kΩ resistors are ready. Add a **quad op-amp**. An **LM324** is a good start. A **TL074** will do too. Pin 4 goes to the red wire and pin 11 to the black wire. Its four + inputs (pins 3, 5, 10 and 12) all go by the knob’s middle leg. Its four − inputs go to the four steps of the ladder.

## step:add-leds

Add four **LEDs**, one from each 1 kΩ resistor to the black wire. Each long leg faces its resistor. Press **Run**. The knob is at 4.5 V, so the first two LEDs light. Select the knob and slide **Knob position** up to light more.

## hint:needs-op-amp

Drag a quad op-amp from the **Parts** drawer. An LM324 is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-power

Pin 4 must share a column with the red wire. Pin 11 must share a column with the black wire.

## hint:input-not-on-knob

Pin 3, the + input of the first op-amp, must share a column with the knob’s middle leg.

## hint:step-wrong

Pin 2 should sit on the first step of the ladder, about 1.8 V. Check that the op-amp sits in the right columns.

## hint:needs-four-leds

Add four LEDs, one for each op-amp output.

## hint:first-step-low

The first output should be high. Check that the knob is at 4.5 V, above the first step.

## hint:second-step-low

The second output should be high. Check that the knob is at 4.5 V, above the second step.

## hint:third-step-high

The third output should be low. Its step is at 5.4 V, above the knob. Check that **Knob position** is in the middle.

## deeper:four-in-one

A quad op-amp is four op-amps in one chip, sharing the same two supply legs. Here none of them has feedback, so each one is a comparator. Their outputs go high when the knob is above their step. The ladder splits 9 V into steps of 1.8 V, so the steps sit at 1.8, 3.6, 5.4 and 7.2 V.
