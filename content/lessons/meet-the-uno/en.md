<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Meet the Uno-style board

## summary

The classic first board, with sockets along its edges.

## overview

The **Uno-style board** is the board many people start with. It sits on the Bench next to the breadboard, and jumper wires push into the sockets along its edges.

It has the same **ATmega328P** chip as the Nano-style board, so the same Programs run on both. It works at 5 V, and you program it in C.

Select the board and press **F** to step through its parts. Find the USB socket, the power jack and the second chip that talks to USB.

## components

- **Uno-style board**: on the Bench, behind the breadboard.
- **Resistor**: 220 Ω.
- **LED**: wired to D13 and GND.

## circuit

Press **Run**. The LED blinks with the board's own LED marked L.

Try moving the wire from **D13** to **D8**, then change both 13s in the Program to 8. Press **Run**: your LED still blinks, but the L LED stays dark.

## maths

When the pin is on, it sits at 5 V. The LED uses about 2 V, so the resistor has the rest:

$$ V_R = 5 − 2 = {{ 5 - 2 : V }} $$

The current through the resistor, and so the LED, is:

$$ I = V_R / R = {{ 5 - 2 }} / {{ r.resistance }} = {{ (5 - 2) / r.resistance : A }} $$

That is safe for the LED and the pin. Try a 440 Ω resistor: half the current, and a dimmer LED.

## deeper:power-jack

The round jack takes 7 to 12 V from a plug-in supply. A regulator on the board drops it to a steady 5 V for the chip. Over USB, the board takes 5 V straight from the computer.
