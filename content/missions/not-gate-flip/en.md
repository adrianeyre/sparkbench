<!-- Mission 79. Words only: the circuit and checks are in not-gate-flip.json. -->

## title

Upside-down logic

## summary

A NOT gate turns high into low and low into high. Use one to turn an LED off with a button.

## complete

Your NOT gate flips its input. Button up: the input is low, so the output is high and the LED is on. Button down: the input is high, so the LED goes off.

## step:add-led

This chip holds six NOT gates. The first one’s input is held low by a 10 kΩ resistor. Add an **LED** from the resistor on its output to the − side. Press **Run**. The input is low, so the LED lights.

## step:add-button

Add a **push button** from the + side to the gate’s input. Press **Run** and hold the button with **Press and hold**. The input goes high, so the LED goes out.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:led-not-on-output

The LED must make a chain with the 1 kΩ resistor, from the gate’s output (Pin 2) to −. Its long leg goes by the resistor.

## hint:led-off-at-rest

The LED should be on while the input is low. Check which way round the LED is.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:button-not-on-input

The button must join the + side to the gate’s input (Pin 1), by the 10 kΩ resistor.

## hint:led-on-when-pressed

The LED is still on. Hold the button down, and check it joins + to the input.

## deeper:cmos

This is a **CMOS** chip (the 4000 series). It runs on anything from 3 V to 15 V, so the 9 V battery is fine. Its inputs draw almost no current, which is why a 10 kΩ pull-down is plenty to hold one low. A NOT gate is also called an **inverter**.
