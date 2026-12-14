## title

Comparator faults

## summary

The comparator should pull its output low and light the LED. Find what stops it.

## question:reference-too-high

The LED stays dark. Which resistor has the wrong value?

## hint:reference-too-high

The + input must be below the − input. Which resistor sets the + input?

## explain:reference-too-high

The bottom resistor on the + input is 47 kΩ, not 4.7 kΩ. That lifts the + input above the − input, so the output stays off.

## question:comparator-unpowered

The LED stays dark. Which wire is in the wrong place?

## hint:comparator-unpowered

A chip needs power on its supply pin. Follow it to the + rail.

## explain:comparator-unpowered

The wire to the chip’s supply pin is one column away. With no power, the comparator cannot pull its output low.

## question:comparator-led-backwards

The output pulls low, but the LED stays dark. What is wrong?

## hint:comparator-led-backwards

Which way should the LED face, between + and the output?

## explain:comparator-led-backwards

The LED is the wrong way round, so it blocks the current into the output.

## question:comparator-led-loose

The LED stays dark. Which part is in the wrong place?

## hint:comparator-led-loose

Check that the LED resistor’s legs each share a row with something.

## explain:comparator-led-loose

One leg of the LED’s resistor is in a row of its own, so the LED has no supply.

## question:minus-input-shorted

The LED stays dark. Which wire is the problem?

## hint:minus-input-shorted

Is there a wire that holds one input at 0 V?

## explain:minus-input-shorted

This wire joins the − input straight to the − rail. Now the + input is higher, so the output stays off.
