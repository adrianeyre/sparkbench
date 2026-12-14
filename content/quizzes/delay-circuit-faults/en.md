## title

Delay circuit faults

## summary

A capacitor charges, then a transistor turns an LED on. Find what stops the LED coming on.

## question:timing-too-big

The LED should come on after a short wait. It never does. Which part is wrong?

## hint:timing-too-big

Check the resistor that charges the capacitor.

## explain:timing-too-big

The charging resistor is 10 MΩ. With the 10 kΩ base resistor taking most of the voltage, the capacitor never charges enough to turn the transistor on.

## question:cap-shorted

The LED never comes on. Which wire is the problem?

## hint:cap-shorted

Is there a wire across the capacitor?

## explain:cap-shorted

This wire joins both legs of the capacitor, so it can never charge. Its voltage stays at 0 V and the transistor stays off.

## question:base-loose

The capacitor charges, but the LED stays dark. Which part is in the wrong place?

## hint:base-loose

Follow the path from the capacitor to the transistor.

## explain:base-loose

One leg of the base resistor is in a row on its own. No current reaches the transistor’s base, so it stays off.

## question:delay-led-backwards

The transistor turns on, but the LED stays dark. What is wrong?

## hint:delay-led-backwards

Which way round is the LED?

## explain:delay-led-backwards

The LED is the wrong way round, so it blocks the current that the transistor would let through.

## question:timing-cap-backwards

The timing capacitor is damaged when you run it. Which part is wrong?

## hint:timing-cap-backwards

Check the stripe on the timing capacitor.

## explain:timing-cap-backwards

The timing capacitor is the wrong way round. Its − leg must go to the − rail, or it is damaged as it charges.
