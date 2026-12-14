<!-- Mission 224. Words only: the circuit and checks are in pick-a-water-strip.json. -->

## title

Pick a water strip

## summary

Rain, soil and water-level strips are bare tracks that water joins together. Read how wet one is.

## complete

Your wetness meter works. Dry, the strip is a very high resistance, so the middle voltage is low. Wet, water bridges its tracks, the resistance falls to a few kilohms, and the middle voltage rises above 3 V. The soil probe, the water level sensor and the rain sensor all work this way.

## step:add-strip

Add a **water strip** above the 10 kΩ resistor. The **Soil moisture probe**, the **Water level sensor** or the **Rain sensor pad** will do. One leg goes by the red wire and the other by the resistor. Press **Run**. It is dry, so the middle stays below 3 V.

## step:make-it-wet

Select the strip and raise **Moisture** to 80 %. Water bridges its tracks, and the middle voltage rises above 3.3 V.

## tip:make-it-wet

Select the strip, then slide **Moisture** up while the Circuit runs.

## hint:needs-strip

Drag a **water strip**, such as a rain sensor, from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:strip-not-to-plus

One strip leg must share a column with the red wire.

## hint:strip-not-at-mid

The other leg must share a column with the 10 kΩ resistor.

## hint:dry-voltage

The middle voltage is too high for a dry strip. Check both strip legs.

## hint:wet-voltage

The middle voltage is not high enough yet.

## hint:still-dry

The middle voltage is still low. Select the strip and raise **Moisture** to 80 %.

## deeper:rusting-tracks

Current through wet bare tracks slowly rots the metal. Real strips last longer if you power them only while you take a reading. A capacitive soil sensor has no bare metal in the soil, so it lasts much longer.
