<!-- Mission 49. Words only: the circuit and checks are in pnp-high-side.json. -->

## title

PNP switch on the + side

## summary

A PNP transistor sits on the + side. It turns on when its base is pulled low. Try it.

## complete

Your PNP switch works. Its base is held high, so it starts off. Pressing the button pulls the base low. Current then flows out of the base, and the transistor turns on.

## step:add-pnp

Add a **PNP transistor**. Its emitter (E) goes to the red wire. Its base (B) goes between the two 10 kΩ resistors. Its collector (C) goes by the LED’s resistor. Press **Run**. The LED stays off.

## step:add-button

Add a **push button** from the lower 10 kΩ resistor to the black wire. Press **Run** and hold it with **Press and hold**. The base is pulled low, and the LED lights.

## hint:needs-pnp

Drag a PNP transistor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-plus

A PNP’s emitter (E) goes to +. Put it in the red wire’s column.

## hint:base-not-to-divider

The base (B) must share a column with the point between the two 10 kΩ resistors.

## hint:collector-not-to-led

The collector (C) must share a column with the LED’s resistor.

## hint:led-on-too-soon

The LED is on before the button is pressed. Check the PNP’s legs: emitter to +, base to the resistors.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LED is off. Hold the button with **Press and hold**.

## deeper:high-side

An NPN usually sits between the load and − (a **low-side** switch). A PNP sits between + and the load (a **high-side** switch). Cars use high-side switches, because the metal body is the − side. A load switched on its + side is safe to touch to the body.
