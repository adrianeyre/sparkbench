<!-- Mission 28. Words only: the circuit and checks are in steady-with-a-zener.json. -->

## title

Steady with a Zener

## summary

A Zener diode holds a steady voltage, even when the battery changes.

## complete

The Zener held about 5 V at 9 V and at 12 V. The resistor takes the extra voltage, and the Zener lets just enough current pass to keep its own voltage the same.

## step:add-zener

Add a **Zener diode** from the end of the 470 Ω resistor to −. Put it in backwards: the stripe goes to the resistor. Press **Run**. The voltage there is now about 5 V.

## step:add-led

Add an **LED** after the 1 kΩ resistor. Then select the battery and set its **Voltage** to 12 V. Press **Run**. The Zener still holds about 5 V.

## hint:needs-zener

Drag a Zener diode from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:zener-not-to-minus

The Zener’s plain end (the anode) must join the − rail.

## hint:zener-voltage

The voltage across the Zener isn’t about 5 V yet.

## hint:zener-low

The voltage is too low. Is the Zener the right way? Its stripe goes to the resistor.

## hint:zener-high

The voltage is too high. Check that the Zener joins the resistor to −.

## hint:needs-led

Drag an LED from the **Parts** drawer onto the board.

## hint:led-not-in-place

The LED must follow the 1 kΩ resistor: long leg by the resistor, short leg to −.

## hint:led-current

The LED current isn’t right yet.

## hint:led-dark

The LED is dark. Is it the right way round?

## hint:battery-not-12

Select the battery and set its **Voltage** to 12 V.

## deeper:breakdown

Turned backwards, a normal diode blocks. A Zener is built to give way at one exact voltage, here 5.1 V. Above that it conducts as much as it must to stay at 5.1 V. The 470 Ω resistor drops the rest: (12 − 5.1) / 470 ≈ 15 mA flows, shared between the Zener and the LED.
