<!-- Mission 306. Words only: the circuit and checks are in any-big-capacitor-will-do.json. -->

## title

Any big capacitor will do

## summary

Fill a big capacitor with a button, then let go. It keeps an LED lit for a while.

## complete

The LED stayed lit after you let go. Any polarised capacitor can hold charge like this: a plain one, a 63 V or 6.3 V electrolytic, a low-ESR one, a tantalum or even a supercapacitor. Check the voltage rating first. A 6.3 V one would be damaged by 9 V, so this Circuit runs on 5 V.

## step:add-capacitor

Add any **polarised capacitor** where the two resistors meet. An **electrolytic capacitor 63 V** is a good start. A **capacitor**, **6.3 V electrolytic**, **low-ESR capacitor**, **tantalum capacitor** or **supercapacitor** will do too. Its + leg goes by the resistors. Its − leg (the stripe) goes to −. Set its **Capacitance** to 1000 µF.

## step:add-led

Add the **LED** after the second resistor, with its long leg by the resistor and its short leg to −. Press **Run**. Select the button and hold **Press and hold** for a few seconds. Then let go. The LED stays lit and slowly fades.

## hint:needs-capacitor

Drag a polarised capacitor from the **Parts** drawer onto the board. Any kind will do.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-plus

The capacitor’s + leg (the long one) must share a column with the end of the first resistor.

## hint:capacitor-minus

The capacitor’s − leg (by the stripe) must join the − rail.

## hint:led-not-in-place

The LED goes from the second resistor to −: long leg by the resistor.

## hint:led-dark

The LED is dark. Hold the button for longer to fill the capacitor, then let go. Is the **Capacitance** 1000 µF?

## deeper:ratings

Every capacitor has a voltage rating. Go over it and the capacitor fails. A 6.3 V electrolytic is fine on 5 V, but not on 9 V. A 63 V one is safe on both, but it is bigger. Polarised capacitors also have a + leg, which must face the higher voltage.
