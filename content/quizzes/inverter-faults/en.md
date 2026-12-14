## title

Inverter faults

## summary

A NOT gate flips low to high and lights an LED. Find what spoils each one.

## question:not-switch-on

The LED should light, but it stays dark. Which part is set wrong?

## hint:not-switch-on

A NOT gate flips its input.

## explain:not-switch-on

The switch is on, so the input is high. A NOT gate turns high into low, and the LED goes dark.

## question:not-unpowered

The LED stays dark. Which wire is in the wrong place?

## hint:not-unpowered

Follow pin 14 to the + rail.

## explain:not-unpowered

The wire to pin 14 is one column away, so the chip has no power.

## question:schmitt-led-backwards

A Schmitt inverter’s output is high, but the LED stays dark. What is wrong?

## hint:schmitt-led-backwards

Which way does the LED face?

## explain:schmitt-led-backwards

The LED is the wrong way round, so it blocks the current.

## question:cmos-not-big-resistor

A CD4069 on 9 V should light its LED, but it is far too dim. Which part has the wrong value?

## hint:cmos-not-big-resistor

Read the LED resistor’s value.

## explain:cmos-not-big-resistor

The resistor is 1 MΩ, so almost no current flows. About 1 kΩ suits a 9 V CMOS output.

## question:cmos-not-input-high

A CD4069 on 9 V should light its LED, but it stays dark. Which wire is the problem?

## hint:cmos-not-input-high

Is there a wire that holds the input high?

## explain:cmos-not-input-high

This wire joins the input to the + rail. High in gives low out, so the LED stays dark.
