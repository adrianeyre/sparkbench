<!-- Mission 20. Words only: the circuit and checks are in turn-the-dimmer.json. -->

## title

Turn the dimmer

## summary

Use a potentiometer as a resistor you can change by turning a knob.

## complete

Turning the knob changes how much of the potentiometer’s track the current passes through. Less track means less resistance and a brighter LED. The fixed resistor keeps the LED safe at full turn.

## step:add-safety

Add a **resistor** with one leg in the LED’s long-leg column. Set its **Resistance** to 330 Ω. It keeps the LED safe, whatever the knob does.

## step:add-pot

Add a **Potentiometer**. Its middle leg (the wiper) goes to the resistor’s free leg. One end leg goes to the red wire. Press **Run**. Then set **Knob position** all the way to 1. The LED is at full brightness.

## hint:needs-safety

Add a resistor and set its **Resistance** to 330 Ω.

## hint:safety-not-to-led

One leg of the resistor must share a column with the LED’s long leg.

## hint:needs-pot

Drag a **Potentiometer** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:pot-not-in-chain

The chain must go + rail, potentiometer, resistor, LED, − rail. The wiper (middle leg) goes to the resistor, and one end leg to the red wire.

## hint:bright-current

The LED isn’t at full brightness yet.

## hint:still-dim

The LED is still dim. Set **Knob position** to the other end. If it gets dimmer, your end leg is on the other side: try 0 instead of 1.

## deeper:rheostat

Used with only the wiper and one end, a potentiometer is a **variable resistor** (a rheostat). Here it goes from 0 to 10 kΩ. At 10 kΩ the LED gets less than 1 mA. At 0 Ω only the 330 Ω resistor is left, so about (9 − 2) / 330 ≈ 21 mA.
