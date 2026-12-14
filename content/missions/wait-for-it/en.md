<!-- Mission 34. Words only: the circuit and checks are in wait-for-it.json. -->

## title

Wait for it

## summary

A capacitor that fills slowly can make a light come on after a pause.

## complete

The LED came on after a pause. The capacitor filled slowly through the 47 kΩ resistor. When its voltage was high enough, the transistor turned on and lit the LED.

## step:add-capacitor

The 47 kΩ resistor feeds the transistor’s base resistor. Add a **capacitor** from that point to −. Its stripe goes to −.

## step:add-led

Add the **LED** from its resistor to the transistor’s collector. Press **Run** and wait. The LED stays dark at first, then comes on.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-plus

The capacitor’s + leg must share a column with the end of the 47 kΩ resistor.

## hint:capacitor-minus

The capacitor’s − leg (by the stripe) must join the − rail.

## hint:led-not-in-place

The LED goes from its resistor to the transistor’s collector: long leg by the resistor.

## hint:led-timing

The LED should come on after a short pause.

## hint:too-soon

The LED came on at once. Is the capacitor in place, from the 47 kΩ resistor to −?

## hint:too-late

The LED hasn’t come on. Is the capacitor 100 µF, and the LED the right way round?

## deeper:the-pause

The transistor needs about 0.7 V on its base. The capacitor charges through 47 kΩ, so it takes a while to get there. A bigger capacitor or a bigger resistor makes the wait longer. This is how a car’s inside light can stay on, or come on, after a delay.
