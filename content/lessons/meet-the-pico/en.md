<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Meet the Pico-style board

## summary

A small 3.3 V board with two fast cores.

## overview

The **Pico-style board** is long and thin, and sits across the breadboard. Its **RP2040** chip has two cores, so it can do two jobs at once.

It works at **3.3 V**. Its pins are named GP0 to GP28. Its own LED is on GP25, which is not on the header.

Hold its **BOOTSEL** button while plugging it in, and it appears as a USB drive for a new Program.

## components

- **Pico-style board**: across the middle of the breadboard.
- **Resistor**: 100 Ω.
- **LED**: wired to GP15 and GND.

## circuit

Press **Run**. The LED blinks once a second.

Change `15` to `25` in the Program to blink the board's own LED instead.

## maths

When the pin is on, it sits at 3.3 V. The LED uses about 2 V, so the resistor has the rest:

$$ V_R = 3.3 − 2 = {{ 3.3 - 2 : V }} $$

The current through the resistor, and so the LED, is:

$$ I = V_R / R = {{ 3.3 - 2 }} / {{ r.resistance }} = {{ (3.3 - 2) / r.resistance : A }} $$

That is safe for the LED and the pin. Try a 200 Ω resistor: half the current, and a dimmer LED.

## deeper:vbus

VBUS gives 5 V straight from USB, for parts such as servos that need it. The chip itself still works at 3.3 V, so never wire VBUS to an input pin.
