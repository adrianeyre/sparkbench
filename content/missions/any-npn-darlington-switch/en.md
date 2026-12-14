<!-- Mission 267. Words only: the circuit and checks are in any-npn-darlington-switch.json. -->

## title

NPN Darlington switch

## summary

A Darlington transistor holds two transistors in one case. Use one to switch an LED from a button.

## complete

Your Darlington switch works. Two transistors in one case give a huge gain, so a small base current switches the LED. An MPSA13, a TIP122 or the plain Darlington NPN would all do this job. A Darlington needs about 1.4 V at its base, and it never turns fully on.

## step:add-darlington

Add an **NPN Darlington transistor**. An **MPSA13** is a good start. A **TIP122** or the plain **Darlington NPN** will do too. Its emitter (E) goes to the black wire. Its base (B) goes by the 10 kΩ resistor. Its collector (C) goes by the LED’s short leg.

## step:add-button

Add a **push button** from the red wire to the 10 kΩ resistor. Press **Run** and hold it with **Press and hold**. The LED lights.

## hint:needs-darlington

Drag an NPN Darlington transistor from the **Parts** drawer.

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

## deeper:gain

A Darlington has a gain in the thousands, so it can switch a big load from a tiny current. The price is voltage: two base–emitter drops, about 1.4 V. The TIP122 also has small resistors inside, so it needs more base current than an MPSA13. That is why this Mission uses 10 kΩ and not 1 MΩ. The TIP122 can carry 5 A.
