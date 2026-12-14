<!-- Mission 218. Words only: the circuit and checks are in pick-an-optocoupler.json. -->

## title

Pick an optocoupler

## summary

An optocoupler passes a signal by light, so the two sides have no wire between them.

## complete

The button lit a tiny LED inside the chip. Its light turned on a transistor on the other side, which lit your LED. The TLP521, LTV817, 4N25 and 4N35 all do this. The 4N25 and 4N35 have six Pins, so check where the output Pins are.

## step:add-chip

A **push button** and a 1 kΩ resistor are ready on the input side. Add an **optocoupler** chip across the middle gap, by them. Any one will do: a TLP521, an LTV817, a 4N25 or a 4N35.

## step:add-led

Add a 1 kΩ **resistor** and a green **LED** from the + side to the chip’s output. Press **Run** and hold the button with **Press and hold**. The LED lights.

## hint:needs-chip

Drag the optocoupler chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-pressed

The LED is off. Hold the button, and check that the LED’s short leg joins the chip’s output Pin.

## deeper:isolation

The two sides of an optocoupler are **isolated**: only light crosses the gap. That keeps a noisy or high-voltage side from harming a delicate one. The 4N35 passes more current than the 4N25, for the same input current.
