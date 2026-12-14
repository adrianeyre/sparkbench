## title

Bar graph faults

## summary

The knob is turned high, so all four LEDs should light. Find what spoils it.

## question:knob-down

All four LEDs should light, but they all stay dark. Which part is set wrong?

## hint:knob-down

Select the knob and look at how far it is turned.

## explain:knob-down

The knob is turned almost to the bottom. Its voltage is below every step of the ladder, so no comparator turns on.

## question:ladder-wrong

Only the top LED stays dark. Which resistor has the wrong value?

## hint:ladder-wrong

The ladder of 10 kΩ resistors sets four steps. Is one of them different?

## explain:ladder-wrong

The top resistor of the ladder is 1 kΩ, not 10 kΩ. That lifts the top step above the knob, so the red LED stays off.

## question:bar-led-backwards

Three LEDs light, but the yellow one stays dark. What is wrong?

## hint:bar-led-backwards

Check which way the yellow LED faces.

## explain:bar-led-backwards

The yellow LED is the wrong way round, so it blocks its current.

## question:bar-chip-ground

All four LEDs stay dark. Which wire is in the wrong place?

## hint:bar-chip-ground

Pin 12 of the chip must go to −.

## explain:bar-chip-ground

The wire from pin 12 is one column away from it. The chip has no − supply, so no output can pull low.

## question:bar-resistor-loose

Only the first green LED stays dark. Which part is in the wrong place?

## hint:bar-resistor-loose

Each LED has its own resistor from the + rail.

## explain:bar-resistor-loose

One leg of that LED’s resistor is in a row of its own, so the LED has no supply.
