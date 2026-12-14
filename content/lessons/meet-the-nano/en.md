<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Meet the Nano-style board

## summary

A tiny board that plugs straight into a breadboard.

## overview

The **Nano-style board** is small enough to sit across the middle of a breadboard. Its pins go straight into the holes, so wiring is quick.

Its brain is an **ATmega328P** chip. It works at 5 V: an output pin is 0 V when off and 5 V when on. You program it in C.

Select the board and press **F** to step through its parts: the chip, the USB socket, the reset button and more.

## components

- **Nano-style board**: across the middle of the breadboard.
- **Resistor**: 220 Ω, to keep the LED safe.
- **LED**: on pin D13.

## circuit

Press **Run**. The LED blinks once a second, and so does the small LED on the board, because both are on pin 13.

Select the board to read its Program. Change `500` to `100` and press **Run** again: it blinks faster.

## maths

When the pin is on, it sits at 5 V. The LED uses about 2 V, so the resistor has the rest:

$$ V_R = 5 − 2 = {{ 5 - 2 : V }} $$

The current through the resistor, and so the LED, is:

$$ I = V_R / R = {{ 5 - 2 }} / {{ r.resistance }} = {{ (5 - 2) / r.resistance : A }} $$

That is safe for the LED and the pin. Try a 440 Ω resistor: half the current, and a dimmer LED.

## deeper:clock

The 16 MHz crystal sets the pace: the chip does up to 16 million simple steps each second. It has 32 KB of flash for your Program and 2 KB of RAM for its variables.
