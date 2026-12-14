## title

Transistor switch faults

## summary

A switch should turn on a transistor and its LED. Find what stops it.

## question:base-resistor-loose

The switch is on, but the LED stays dark. Which part is in the wrong place?

## hint:base-resistor-loose

Follow the path from the switch to the transistor’s middle leg.

## explain:base-resistor-loose

One leg of the base resistor is in a row of its own. No current reaches the base, so the transistor stays off.

## question:huge-base-resistor

The switch is on, but the LED is far too dim to see. Which part is wrong?

## hint:huge-base-resistor

Read the value of the base resistor.

## explain:huge-base-resistor

The base resistor is 10 MΩ. The base current is tiny, so even with a gain of 200 the LED gets far too little. About 10 kΩ turns it fully on.

## question:emitter-to-plus

The LED stays dark. Which wire goes to the wrong rail?

## hint:emitter-to-plus

An NPN transistor’s emitter must go to the − rail.

## explain:emitter-to-plus

The emitter’s wire goes to the + rail. The transistor can never turn on, and the LED has no path to −.

## question:collector-led-backwards

The transistor turns on, but the LED stays dark. What is wrong?

## hint:collector-led-backwards

Which way should the LED face, between + and the collector?

## explain:collector-led-backwards

The LED is the wrong way round, so it blocks the collector current.

## question:control-switch-off

Everything is joined up, but the LED stays dark. Which part is wrong?

## hint:control-switch-off

What turns the transistor on? Select it.

## explain:control-switch-off

The switch is off, so no current reaches the base. With no base current, the transistor stays off.
