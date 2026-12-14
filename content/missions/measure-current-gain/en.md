<!-- Mission 51. Words only: the circuit and checks are in measure-current-gain.json. -->

## title

Measure current gain

## summary

Feed a transistor a tiny base current and see how much bigger the LED current is.

## complete

You measured current gain. A few tens of microamps go into the base. Milliamps flow through the LED, more than a hundred times as much. Turn the knob and both change together.

## step:add-base-resistor

Add a **resistor** from the knob’s middle leg to the transistor’s base. Select it and set its **Resistance** to 220 kΩ. Press **Run**. A tiny base current flows: tens of microamps.

## step:add-led

Add an **LED** from the 470 Ω resistor to the collector. Select the knob and set **Knob position** all the way up. Press **Run**. The LED current is over a hundred times the base current.

## hint:needs-big-resistor

Add a resistor and set its **Resistance** to 220 kΩ. It must be at least 100 kΩ.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:resistor-not-to-wiper

One leg of the resistor must share a column with the knob’s middle leg.

## hint:resistor-not-to-base

The resistor’s other leg must share a column with the transistor’s base.

## hint:base-current

The base current is not in the tiny range yet. Is the resistor set to 220 kΩ?

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-current

The LED current is not right yet.

## hint:led-dim

The LED is dim. Set **Knob position** all the way up, and check the LED’s short leg is on the collector.

## deeper:beta

Current gain is called **β** (beta) or **hFE**: collector current ÷ base current. Here the base gets about (9 − 0.7) / 220 000 ≈ 38 µA. A gain of 200 would allow 7.6 mA. Real transistors vary a lot, so good designs never depend on an exact gain.
