<!-- Mission 54. Words only: the circuit and checks are in doormat-sensor.json. -->

## title

Doormat sensor

## summary

A force sensor lets current through when you step on it. Build a doormat with two pads.

## complete

Your doormat works. A force sensor’s resistance falls as you press it. With two pads side by side, a step on either one lights the LED.

## step:add-pad

Add a **force sensor** from the red wire to the resistor. Then press **Run**. Nobody is on the mat, so the LED stays dark.

## step:add-second-pad

A wide mat needs two pads. Add a second **force sensor** beside the first, with the same two ends. Press **Run**. Select the new pad and raise **Force** to 20 N, as if someone stepped on it.

## hint:needs-pad

Drag a force sensor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:pad-not-in-loop

The force sensor, the resistor and the LED must make one loop from + to −. Put one leg of the sensor by the red wire and the other by the resistor.

## hint:led-dark

The LED is lit, but nobody is pressing the pad. Check that the sensor is in the loop, not a Wire.

## hint:needs-two-pads

You need two force sensors. Drag another one from the **Parts** drawer.

## hint:pads-not-side-by-side

The two pads must sit side by side: both join the red wire at one end and the resistor at the other.

## hint:led-current

The LED current is not right yet.

## hint:nobody-on-mat

The LED is still dark. Select the new pad and raise **Force** while the Circuit runs.

## deeper:two-paths

Two pads in parallel give the current two paths. Each pad on its own is about 600 kΩ when nobody touches it, so hardly any current flows. Press one with 20 N and it falls to under 1 kΩ. The current takes the easy path, and the LED lights. This is how an OR works with sensors: either one will do.
