<!-- Mission 266. Words only: the circuit and checks are in power-pnp-high-side-lights.json. -->

## title

Power PNP high-side lights

## summary

A power PNP transistor switches loads from the + side. Use one to light two LEDs at once.

## complete

Your lights work. The base is held high, so they start off. The button pulls the base low, and the power PNP transistor lets current flow from + to both LEDs. A TIP32C, a TIP42C or a BD140 would all do this job.

## step:add-pnp

Add a **power PNP transistor**. A **TIP32C** is a good start. A **TIP42C** or **BD140** will do too. Its emitter (E) goes to the red wire. Its base (B) goes between the two 4.7 kΩ resistors. Its collector (C) goes where the two 470 Ω resistors meet. Press **Run**. The LEDs stay off.

## step:add-button

Add a **push button** from the lower 4.7 kΩ resistor to the black wire. Press **Run** and hold it with **Press and hold**. Both LEDs light.

## hint:needs-pnp

Drag a power PNP transistor from the **Parts** drawer. A TIP32C is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-plus

A PNP’s emitter (E) goes to +. Put it in the red wire’s column.

## hint:base-not-to-divider

The base (B) must share a column with the point between the two 4.7 kΩ resistors.

## hint:collector-not-to-leds

The collector (C) must share a column with the LEDs’ 470 Ω resistors.

## hint:led-on-too-soon

The LEDs are on before the button is pressed. Check the legs: emitter to +, base to the resistors.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LEDs are off. Hold the button with **Press and hold**.

## deeper:complementary

A power NPN and a power PNP are a **complementary pair**: the TIP31C and TIP32C, the TIP41C and TIP42C, the BD139 and BD140. One switches on the − side and the other on the + side. Put them together and a circuit can push current out and pull it back.
