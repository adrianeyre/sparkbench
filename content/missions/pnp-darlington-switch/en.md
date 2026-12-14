<!-- Mission 268. Words only: the circuit and checks are in pnp-darlington-switch.json. -->

## title

PNP Darlington switch

## summary

A PNP Darlington switches on the + side. Pull its base low and a big current flows.

## complete

Your Darlington switch works. The base is held high, so the LED starts off. The button pulls the base low, and the Darlington’s huge gain lets about 15 mA flow through the LED. A TIP127 or the plain Darlington PNP would both do this job.

## step:add-darlington

Add a **PNP Darlington transistor**. A **TIP127** is a good start. The plain **Darlington PNP** will do too. Its emitter (E) goes to the red wire. Its base (B) goes between the two 10 kΩ resistors. Its collector (C) goes by the LED’s resistor. Press **Run**. The LED stays off.

## step:add-button

Add a **push button** from the lower 10 kΩ resistor to the black wire. Press **Run** and hold it with **Press and hold**. The base is pulled low, and the LED lights.

## hint:needs-darlington

Drag a PNP Darlington transistor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-plus

A PNP’s emitter (E) goes to +. Put it in the red wire’s column.

## hint:base-not-to-divider

The base (B) must share a column with the point between the two 10 kΩ resistors.

## hint:collector-not-to-led

The collector (C) must share a column with the LED’s resistor.

## hint:led-on-too-soon

The LED is on before the button is pressed. Check the legs: emitter to +, base between the two resistors.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LED is off. Hold the button with **Press and hold**.

## deeper:mirror

A PNP Darlington is the mirror of an NPN one: a TIP127 pairs with a TIP122. Both carry up to 5 A, and both need about 1.4 V between the emitter and the base to turn on.
