<!-- Mission 313. Words only: the circuit and checks are in four-bar-comparator-meter.json. -->

## title

Four-bar comparator meter

## summary

A quad comparator lights more LEDs as a knob goes up. Two chips can do this job.

## complete

Your meter works. Each comparator asks one question: is the knob above my step? When it is, its output pulls low and its LED lights. An LM339 or an LM2901 would do this job.

## step:add-comparator

A knob and a ladder of five 10 kΩ resistors are ready. Add a **quad comparator**. An **LM339** is a good start. An **LM2901** will do too. Pin 3 goes to the red wire and pin 12 to the black wire. Its four − inputs (pins 4, 6, 8 and 10) all go by the knob’s middle leg. Its four + inputs go to the four steps of the ladder.

## step:add-leds

Add four **LEDs**, one from each 1 kΩ resistor to its comparator’s output. Each long leg faces its resistor. Press **Run**. The knob is at 4.5 V, so the first two LEDs light. Select the knob and slide **Knob position** up to light more.

## hint:needs-comparator

Drag a quad comparator from the **Parts** drawer. An LM339 is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-power

Pin 3 must share a column with the red wire. Pin 12 must share a column with the black wire.

## hint:input-not-on-knob

Pin 4, the − input of the first comparator, must share a column with the knob’s middle leg.

## hint:step-wrong

Pin 5 should sit on the first step of the ladder, about 1.8 V. Check that the chip sits in the right columns.

## hint:needs-four-leds

Add four LEDs, one for each comparator output.

## hint:first-not-low

The first output should pull low. Check the LED’s short leg is on the output, and the knob is at 4.5 V.

## hint:second-not-low

The second output should pull low. Check the LED’s short leg is on the output, and the knob is at 4.5 V.

## hint:third-not-off

The third output should be off, as its step is at 5.4 V, above the knob. Check that **Knob position** is in the middle.

## deeper:pull-low

A comparator output only pulls down. Its LED hangs from the red wire to the output, so the LED lights when the output pulls low. That happens when the knob (−) is above the step (+). The ladder gives steps at 1.8, 3.6, 5.4 and 7.2 V. At 4.5 V, two steps are passed.
