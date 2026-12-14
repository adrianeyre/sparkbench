## title

NOR gate faults

## summary

Both inputs are low, so the NOR gate should light its LED. Find the mistake.

## question:nor-switch-on

The LED should light, but it stays dark. Which part is set wrong?

## hint:nor-switch-on

A NOR gate goes low if any input is high.

## explain:nor-switch-on

Switch A is on, so input A is high. Any high input makes a NOR output low.

## question:nor-input-to-plus

The LED stays dark. Which wire is the problem?

## hint:nor-input-to-plus

Is there a wire that holds an input high?

## explain:nor-input-to-plus

This wire joins input B to the + rail. A high input makes the NOR output low.

## question:nor-led-loose

The LED stays dark. Which part is in the wrong place?

## hint:nor-led-loose

Check the legs of the LED’s resistor.

## explain:nor-led-loose

One leg of the LED’s resistor is in a row of its own, so it is not joined to the output.

## question:nor-led-to-plus

The LED stays dark. Which wire goes to the wrong rail?

## hint:nor-led-to-plus

Follow the LED’s short leg to a rail.

## explain:nor-led-to-plus

The LED’s wire goes to the + rail. A high output and + on the other side means no current.
