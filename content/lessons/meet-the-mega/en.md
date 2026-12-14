<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Meet the Mega-style board

## summary

A big board with dozens of extra pins.

## overview

The **Mega-style board** looks like a long Uno-style board. Its chip, the **ATmega2560**, has far more pins: 54 digital pins, 16 analog inputs and four serial ports.

It still works at 5 V and runs C. Programs for the Uno-style board run on it too.

Pick it when a project needs lots of buttons, lights or sensors at once. Select it and press **F** to find the long double header at the end.

## components

- **Mega-style board**: on the Bench, behind the breadboard.
- **Resistor**: 220 Ω.
- **LED**: wired to D13 and GND.

## circuit

Press **Run**. The LED blinks once a second.

The Mega has PWM on more pins than the Uno-style board, including pins 44, 45 and 46 on the double header.

## maths

When the pin is on, it sits at 5 V. The LED uses about 2 V, so the resistor has the rest:

$$ V_R = 5 − 2 = {{ 5 - 2 : V }} $$

The current through the resistor, and so the LED, is:

$$ I = V_R / R = {{ 5 - 2 }} / {{ r.resistance }} = {{ (5 - 2) / r.resistance : A }} $$

That is safe for the LED and the pin. Try a 440 Ω resistor: half the current, and a dimmer LED.

## deeper:memory

The ATmega2560 has 256 KB of flash and 8 KB of RAM: eight times the flash and four times the RAM of the ATmega328P. Big Programs with lots of text to print fit easily.
