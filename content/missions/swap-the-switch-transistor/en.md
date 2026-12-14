<!-- Mission 263. Words only: the circuit and checks are in swap-the-switch-transistor.json. -->

## title

Swap the switch transistor

## summary

Many small NPN transistors do the same job. Use any of them to switch an LED from a button.

## complete

Your LED lights. A BC337, a BC548, a BC549, a BC550, a 2N4401, an S8050, a 2N5551 or an MPSA42 would all do this job. They differ in gain, in the current they carry and in the voltage they stand. For a small LED switch, any of them works.

## step:add-transistor

Add a small **NPN transistor**. A **BC337** is a good start. A **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** or **MPSA42** will do too. Its emitter (E) goes to the black wire. Its base (B) goes by the 10 kΩ resistor. Its collector (C) goes by the LED’s short leg.

## step:add-button

Add a **push button** from the red wire to the 10 kΩ resistor. Press **Run** and hold it with **Press and hold**. The LED lights.

## hint:needs-transistor

Drag a small NPN transistor from the **Parts** drawer. A BC337 is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-minus

The emitter (E) must share a column with the black wire, so it joins −.

## hint:base-not-to-resistor

The base (B, the middle leg) must share a column with the 10 kΩ resistor.

## hint:collector-not-to-led

The collector (C) must share a column with the LED’s short leg.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LED is off. Hold the button with **Press and hold**. Check the button joins the red wire to the 10 kΩ resistor.

## deeper:lookalikes

These transistors look alike and all use the same three legs: E, B and C. Their numbers show the differences. The BC337 carries up to 800 mA. The 2N5551 and MPSA42 stand a much higher voltage, over 100 V. The 2N4401 and S8050 are good all-rounders. None of that matters for one small LED, so any will do.
