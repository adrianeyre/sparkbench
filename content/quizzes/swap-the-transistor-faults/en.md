## title

Swap the transistor faults

## summary

A switch should turn on a transistor and its LED. Find what stops it.

## question:bc337-emitter-to-plus

The BC337 switch is on, but the LED stays dark. Which wire is on the wrong rail?

## hint:bc337-emitter-to-plus

An NPN transistor’s emitter must go to the − rail.

## explain:bc337-emitter-to-plus

The emitter’s wire goes to the + rail. An NPN transistor needs its emitter on −, so it can never turn on.

## question:bc548-base-loose

The BC548 switch is on, but the LED stays dark. Which part is in the wrong place?

## hint:bc548-base-loose

Follow the path from the switch to the transistor’s middle leg.

## explain:bc548-base-loose

One leg of the base resistor is in a row of its own. No current reaches the base, so the transistor stays off.

## question:tip31c-too-big

The TIP31C switch is on, but the LED is far too dim. Which part is wrong?

## hint:tip31c-too-big

Read the value of the base resistor.

## explain:tip31c-too-big

The base resistor is 10 MΩ. The base current is tiny, so even a power transistor passes far too little. About 1 kΩ turns it fully on.

## question:bc557-emitter-to-minus

The BC557 PNP switch is on, but the LED stays dark. Which wire is on the wrong rail?

## hint:bc557-emitter-to-minus

A PNP transistor’s emitter goes to the + rail.

## explain:bc557-emitter-to-minus

The emitter’s wire goes to the − rail. A PNP transistor needs its emitter on +, so no current can flow.

## question:tip32c-switch-unplugged

The TIP32C PNP switch is on, but the LED stays dark. Which wire is wrong?

## hint:tip32c-switch-unplugged

The switch must pull the base down to the − rail.

## explain:tip32c-switch-unplugged

The switch’s wire to the − rail is one column away. Nothing pulls the base down, so the PNP transistor stays off.

## question:tip127-led-backwards

The TIP127 turns on, but the LED stays dark. What is wrong?

## hint:tip127-led-backwards

Check which way the LED faces.

## explain:tip127-led-backwards

The LED is the wrong way round. Its short leg must go to the − rail.
