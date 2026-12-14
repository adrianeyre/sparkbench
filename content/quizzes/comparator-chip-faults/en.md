## title

Comparator chip faults

## summary

Each comparator should pull its output low and light the LED. Find what stops it.

## question:lm2903-unpowered

The LED stays dark. Which wire is in the wrong place?

## hint:lm2903-unpowered

A chip needs power on its supply Pin. Follow it to the + rail.

## explain:lm2903-unpowered

The wire to the LM2903’s supply Pin is one column away. With no power, it cannot pull its output low.

## question:lm2903-led-backwards

The LM2903 pulls low, but the LED stays dark. What is wrong?

## hint:lm2903-led-backwards

Which way should the LED face, between + and the output?

## explain:lm2903-led-backwards

The LED is the wrong way round, so it blocks the current into the output.

## question:lm2901-reference

The LED stays dark. Which resistor has the wrong value?

## hint:lm2901-reference

The + input must be below the − input. Which resistor sets the + input?

## explain:lm2901-reference

The bottom resistor on the + input is 47 kΩ, not 4.7 kΩ. That lifts the + input above the − input, so the LM2901’s output stays off.

## question:lm2901-unpowered

The LED stays dark. Which wire is in the wrong place?

## hint:lm2901-unpowered

Pin 3 of the chip is its supply.

## explain:lm2901-unpowered

The wire to pin 3 is one column away, so the LM2901 has no power.
