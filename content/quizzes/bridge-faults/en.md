## title

Bridge faults

## summary

The bridge is out of balance, so its LED should light. Find what stops it.

## question:bridge-balanced

The LED should light, but it stays dark. Which resistor has the wrong value?

## hint:bridge-balanced

The LED only lights when the two middles are at different voltages.

## explain:bridge-balanced

The left top resistor is 1 kΩ, not 10 kΩ. Now both sides match, so the middles sit at the same voltage and the LED gets nothing.

## question:bridge-led-backwards

The bridge is out of balance, but the LED stays dark. What is wrong?

## hint:bridge-led-backwards

Which middle is higher? The LED must point from it to the other.

## explain:bridge-led-backwards

The LED is the wrong way round. The right middle is higher, so the LED must point to the left middle.

## question:bridge-led-loose

The LED stays dark. Which part is in the wrong place?

## hint:bridge-led-loose

Check that both LED legs share a row with something.

## explain:bridge-led-loose

One leg of the LED is in a row of its own, so nothing joins it to the left middle.

## question:bridge-right-shorted

The LED stays dark. Which wire is the problem?

## hint:bridge-right-shorted

Is there a wire that holds the right middle at 0 V?

## explain:bridge-right-shorted

This wire joins the right middle to the − rail. It is now lower than the left middle, so the LED cannot light.
