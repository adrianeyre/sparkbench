<!-- Mission 40. Words only: the circuit and checks are in supercapacitor-store.json. -->

## title

Supercapacitor store

## summary

A supercapacitor stores so much charge it can run an LED for minutes.

## complete

Your supercapacitor still feeds the LED, long after you let go. It holds thousands of times more charge than a normal capacitor.

## step:add-supercap

Add a **supercapacitor** where the two resistors meet. Its stripe goes to −. Set its **Capacitance** to 0.1 F.

## step:add-led

Add the **LED** after the 470 Ω resistor. Press **Run**. Hold the button with **Press and hold** for ten seconds to fill the store. Then let go. The LED keeps glowing.

## hint:needs-supercap

Drag a supercapacitor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:supercap-plus

The supercapacitor’s + leg must share a column with the end of the 100 Ω resistor.

## hint:supercap-minus

The supercapacitor’s − leg (by the stripe) must join the − rail.

## hint:led-not-in-place

The LED goes from the 470 Ω resistor to −: long leg by the resistor.

## hint:still-charging

The button is still held, so USB power feeds the LED. Let go of it.

## hint:led-dark

The LED is dark. Hold the button for longer to fill the store, then let go. Is the **Capacitance** 0.1 F?

## deeper:how-much

Charge is Q = C × V. Through 100 Ω a 0.1 F supercapacitor fills with a time constant of R × C = 10 s, so ten seconds takes it to about 3.2 V and 0.32 coulombs. A 100 µF capacitor at the same voltage holds 1000 times less. The LED draws about 3 mA, so the store lasts for a minute or more. Supercapacitors back up clocks and memory when the power goes off.
