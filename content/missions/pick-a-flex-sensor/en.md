<!-- Mission 222. Words only: the circuit and checks are in pick-a-flex-sensor.json. -->

## title

Pick a flex sensor

## summary

A flex sensor’s resistance rises when it bends. Build a divider that shows how far it is bent.

## complete

Your bend meter works. Flat, the sensor is a modest resistance and the middle sits near the middle of the supply. Bent to 90°, its resistance rises, so the sensor takes more of the voltage and the middle falls to about 1 V. A short flex sensor and a long one both do this, with different numbers.

## step:add-flex

Add a **flex sensor** above the 10 kΩ resistor. Either the **Flex sensor** or the **Short flex sensor** will do. One leg goes by the red wire and the other by the resistor. Press **Run**. Lying flat, the middle is between 1 V and 3 V.

## step:bend-it

Select the flex sensor and raise **Bend** to 90°. Its resistance rises, so the middle voltage falls below 1.2 V.

## tip:bend-it

Select the flex sensor, then slide **Bend** up while the Circuit runs.

## hint:needs-flex

Drag a **flex sensor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:flex-not-to-plus

One flex sensor leg must share a column with the red wire.

## hint:flex-not-at-mid

The other leg must share a column with the 10 kΩ resistor.

## hint:flat-voltage

The middle voltage is not right yet. Check both flex sensor legs.

## hint:bent-voltage

The middle voltage is not low enough yet.

## hint:still-flat

The middle voltage is still high. Select the flex sensor and raise **Bend** to 90°.

## deeper:why-it-bends

A flex sensor is a strip with a layer of carbon. Bending it spreads the carbon apart, so there are fewer paths for current. Bending it the other way does not help: it only works one way. The long sensor reads about 25 kΩ flat, and the short one about 10 kΩ.
