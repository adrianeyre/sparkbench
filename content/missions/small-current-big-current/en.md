<!-- Mission 48. Words only: the circuit and checks are in small-current-big-current.json. -->

## title

Small current, big current

## summary

A transistor lets a tiny current switch a much bigger one. Use it to light an LED.

## complete

Your transistor switch works. Less than 1 mA flows into the base. It lets about 15 mA flow through the LED. That is why transistors are used to switch big loads from small signals.

## step:add-transistor

Add an **NPN transistor**. Its emitter (E) goes to the black wire. Its base (B) goes by the 10 kΩ resistor. Its collector (C) goes by the LED’s short leg.

## step:add-button

Add a **push button** from the red wire to the 10 kΩ resistor. Press **Run** and hold the button with **Press and hold**. A tiny current flows into the base, and the LED lights.

## hint:needs-transistor

Drag an NPN transistor from the **Parts** drawer.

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

## hint:base-current

Too much current flows into the base. Keep the 10 kΩ resistor between the button and the base.

## deeper:gain

The base current here is about (9 − 0.7) / 10 000 ≈ 0.8 mA. The transistor could pass a hundred times that, but the LED’s 470 Ω resistor only asks for about 15 mA. So the transistor is fully on: we say it is **saturated**, and it acts like a closed switch.
