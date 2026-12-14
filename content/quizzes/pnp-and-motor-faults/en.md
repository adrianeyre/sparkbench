## title

PNP and motor faults

## summary

A PNP switch and a Darlington motor driver, each with one mistake.

## question:pnp-emitter-to-minus

The PNP switch is on, but the LED stays dark. Which wire goes to the wrong rail?

## hint:pnp-emitter-to-minus

A PNP transistor’s emitter goes to the + rail.

## explain:pnp-emitter-to-minus

The emitter’s wire goes to the − rail. A PNP transistor needs its emitter on +, so no current can flow.

## question:pnp-switch-unplugged

The LED stays dark. Which wire is in the wrong place?

## hint:pnp-switch-unplugged

The switch must pull the base down to the − rail.

## explain:pnp-switch-unplugged

The switch’s wire to the − rail is one column away. Nothing pulls the base down, so the PNP transistor stays off.

## question:pnp-led-backwards

The PNP transistor turns on, but the LED stays dark. What is wrong?

## hint:pnp-led-backwards

Check which way the LED faces.

## explain:pnp-led-backwards

The LED is the wrong way round. Its short leg must go to the − rail.

## question:motor-unplugged

The motor driver’s switch is on, but the motor does not spin. Which wire is wrong?

## hint:motor-unplugged

Follow the motor back to the + rail.

## explain:motor-unplugged

The wire from the motor to the + rail is one column away. The motor has no supply, so it cannot spin.

## question:motor-base-loose

The switch is on, but the motor does not spin. Which part is in the wrong place?

## hint:motor-base-loose

Follow the base current from the switch to the Darlington.

## explain:motor-base-loose

One leg of the base resistor is in a row of its own. The Darlington gets no base current, so it stays off.
