<!-- Mission 220. Words only: the circuit and checks are in pick-a-thermistor.json. -->

## title

Pick a thermistor

## summary

An NTC thermistor’s resistance falls as it warms. Put one in a divider and watch its voltage drop.

## complete

Your thermometer works. At 25 °C the 4.7 kΩ thermistor equals the resistor above it, so each takes half of 5 V. As it warms to 80 °C its resistance falls to about 600 Ω, so it takes only a small share of the voltage. A 10 kΩ thermistor would do the same job with a different resistor.

## step:add-thermistor

Add an **NTC thermistor** under the 4.7 kΩ resistor. Any of them will do: the **Thermistor**, the **NTC thermistor (100 kΩ)** or the **NTC thermistor (4.7 kΩ)**. One leg goes by the resistor and the other by the black wire. Press **Run**. At 25 °C it is as big as the resistor, so the middle is about 2.5 V.

## step:warm-up

Select the thermistor and raise **Temperature** to 80 °C. Its resistance falls, so the middle voltage drops below 1 V.

## tip:warm-up

Select the thermistor, then slide **Temperature** up while the Circuit runs.

## hint:needs-thermistor

Drag an **NTC thermistor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:thermistor-not-at-top

One thermistor leg must share a column with the free end of the 4.7 kΩ resistor.

## hint:thermistor-not-to-minus

The other thermistor leg must share a column with the black wire.

## hint:mid-voltage

The middle voltage is not right yet. Check both thermistor legs.

## hint:mid-warm

The middle voltage is not low enough yet.

## hint:still-cool

The middle voltage is still high. Select the thermistor and raise **Temperature** to 80 °C.

## deeper:beta-value

A thermistor’s resistance follows a curve set by its **beta** value. For the 4.7 kΩ one, beta is about 3950 K. The 100 kΩ one has a beta of about 4250 K. Warm it up and the resistance falls fast at first, then more slowly.
