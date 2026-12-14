<!-- Mission 22. Words only: the circuit and checks are in brightness-ladder.json. -->

## title

Brightness ladder

## summary

Three LEDs, three resistors. See how the size of a resistor sets the current.

## complete

The bigger the resistor, the smaller the current. 2.2 kΩ lets through about a fifth of what 470 Ω does, and 10 kΩ about a twentieth. Ohm’s law says so: I = V / R.

## step:medium

One LED already glows through a 470 Ω resistor. Add a second **resistor** and **LED** path next to it. Set the resistor’s **Resistance** to 2.2 kΩ. Press **Run**.

## step:dim

Add a third path with a 10 kΩ **resistor** and an **LED**. Press **Run** and compare the three LEDs. Select each resistor to see its current.

## hint:needs-2k2

Add a resistor and set its **Resistance** to 2.2 kΩ (2200 Ω).

## hint:medium-path

The new path goes + rail, 2.2 kΩ resistor, LED, − rail. The LED’s long leg goes by the resistor.

## hint:medium-current

The current through the 2.2 kΩ resistor isn’t right yet.

## hint:needs-10k

Add a resistor and set its **Resistance** to 10 kΩ (10000 Ω).

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:dim-path

The third path goes + rail, 10 kΩ resistor, LED, − rail. The LED’s long leg goes by the resistor.

## hint:dim-current

The current through the 10 kΩ resistor isn’t right yet.

## hint:bright-current

The first LED’s path has changed. Put its 470 Ω resistor and LED back as they were.

## deeper:ohms-law

Each resistor gets about 9 − 1.8 = 7.2 V. So I = 7.2 / 470 ≈ 15 mA, 7.2 / 2200 ≈ 3.3 mA and 7.2 / 10000 ≈ 0.7 mA. Your eye is not a good meter, though: the dim LED still looks lit, because eyes respond to light on a sliding scale.
