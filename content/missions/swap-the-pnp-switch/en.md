<!-- Mission 264. Words only: the circuit and checks are in swap-the-pnp-switch.json. -->

## title

Swap the PNP switch

## summary

A PNP transistor switches on the + side. Many small PNP transistors do this same job.

## complete

Your PNP switch works. The base starts high, so the LED is off. The button pulls the base low, current flows out of the base, and the LED lights. A BC557, BC558, BC327, 2N2907, 2N4403, S8550 or 2N5401 would all do this job.

## step:add-pnp

Add a small **PNP transistor**. A **BC557** is a good start. A **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** or **2N5401** will do too. Its emitter (E) goes to the red wire. Its base (B) goes between the two 10 kΩ resistors. Its collector (C) goes by the LED’s resistor. Press **Run**. The LED stays off.

## step:add-button

Add a **push button** from the lower 10 kΩ resistor to the black wire. Press **Run** and hold it with **Press and hold**. The base is pulled low, and the LED lights.

## hint:needs-pnp

Drag a small PNP transistor from the **Parts** drawer. A BC557 is a good choice.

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

## deeper:pairs

Many PNP transistors have an NPN partner with the same size and gain. The BC557 pairs with the BC547, the BC327 with the BC337, and the 2N2907 with the 2N2222. A pair lets you build circuits that push and pull.
