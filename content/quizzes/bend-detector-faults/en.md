## title

Bend detector faults

## summary

A flex sensor turns on a transistor and its LED. Find what stops it.

## question:flex-loose

The LED stays dark. Which part is in the wrong place?

## hint:flex-loose

Check both legs of the flex sensor.

## explain:flex-loose

One leg of the flex sensor is in a row of its own. The base gets no voltage, so the transistor stays off.

## question:bottom-shorted

The LED stays dark. Which wire is the problem?

## hint:bottom-shorted

Is there a wire across the 4.7 kΩ resistor?

## explain:bottom-shorted

This wire joins the sensing point straight to −. The point is held at 0 V, so the transistor can never turn on.

## question:detector-led-backwards

The transistor turns on, but the LED stays dark. What is wrong?

## hint:detector-led-backwards

Check which way the LED faces.

## explain:detector-led-backwards

The LED is the wrong way round, so it blocks the current.

## question:base-resistor-loose

The LED stays dark. Which part is not pushed into the right place?

## hint:base-resistor-loose

Follow the path from the sensor to the transistor’s base.

## explain:base-resistor-loose

One leg of the 1 kΩ base resistor is in a row of its own, so the base gets no current.

## question:detector-emitter-unplugged

The LED stays dark. Which wire is in the wrong place?

## hint:detector-emitter-unplugged

Follow the transistor’s emitter to the − rail.

## explain:detector-emitter-unplugged

The emitter’s wire is one column away from its leg. Current has no way out of the transistor.
