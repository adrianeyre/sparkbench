<!-- Mission 223. Words only: the circuit and checks are in pick-a-force-sensor.json. -->

## title

Pick a force sensor

## summary

A force sensor’s resistance falls when you press it. Build a divider that shows how hard it is pressed.

## complete

Your pressure meter works. Untouched, the sensor is a few hundred kilohms and the middle voltage is close to 0 V. Pressed with 20 N, it falls to about 500 Ω, so it takes almost no voltage and the middle jumps to nearly 5 V. A small pad and a large pad both work this way.

## step:add-pad

Add a **force sensor** above the 10 kΩ resistor. Either the **Force sensor (FSR)** or the **Large force sensor** will do. One leg goes by the red wire and the other by the resistor. Press **Run**. Nobody presses it, so the middle stays below 0.5 V.

## step:press-it

Select the force sensor and raise **Force** to 20 N, as if you stood on it. The middle voltage jumps above 4 V.

## tip:press-it

Select the force sensor, then slide **Force** up while the Circuit runs.

## hint:needs-pad

Drag a **force sensor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:pad-not-to-plus

One force sensor leg must share a column with the red wire.

## hint:pad-not-at-mid

The other leg must share a column with the 10 kΩ resistor.

## hint:rest-voltage

The middle voltage is too high with nobody on the pad. Check both force sensor legs.

## hint:pressed-voltage

The middle voltage is not high enough yet.

## hint:not-pressed

The middle voltage is still low. Select the force sensor and raise **Force** to 20 N.

## deeper:not-a-scale

A force sensor tells you how hard, but not how much, in grams. Its resistance changes in a curve, not a straight line, and it drifts with time. It is good for “is someone there?” and “harder or softer?”. For weighing, use a load cell.
