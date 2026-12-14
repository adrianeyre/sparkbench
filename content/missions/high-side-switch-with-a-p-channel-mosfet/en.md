<!-- Mission 381. Words only: the circuit and checks are in high-side-switch-with-a-p-channel-mosfet.json. -->

## title

High-side switch with a P-channel MOSFET

## summary

A P-channel MOSFET sits on the + side and turns on when its gate is pulled low. Build one with an IRF9540.

## complete

Your high-side switch works. The IRF9540 turns on when its gate is pulled below its source, the opposite way to an N-channel MOSFET.

## step:add-mosfet

Add an **IRF9540**. Its source (S) goes to the red + rail. Its gate (G) goes to the 10 kΩ resistor and the button. Its drain (D) goes to the LED’s resistor. Press **Run**: the resistor holds the gate up at 9 V, so the LED stays off.

## step:press

Hold the button with **Press and hold**. It pulls the gate down to 0 V, 9 V below the source, and the LED lights.

## tip:press

Press **Run**, select the button and use **Press and hold**.

## hint:needs-mosfet

Drag an **IRF9540** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:source-not-to-plus

The source (S, the right leg) must reach the red + rail.

## hint:gate-not-to-pull-up

The gate (G, the left leg) must share a column with the 10 kΩ resistor and the button.

## hint:drain-not-to-led

The drain (D, the middle leg) must share a column with the LED’s resistor.

## hint:led-on-too-soon

The LED is on before the button is pressed. Check the gate is held up by the 10 kΩ resistor.

## hint:led-current

The LED is not getting enough current yet.

## hint:led-off

The LED is off. Hold the button with **Press and hold**.

## deeper:high-side

Switching on the + side keeps the load joined to 0 V when it is off. Car lights and USB power switches work this way. P-channel MOSFETs have a little more on-resistance than N-channel ones of the same size.
