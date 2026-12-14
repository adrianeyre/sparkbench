<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Meet the NodeMCU-style board

## summary

A low-cost 3.3 V Wi-Fi board built round the ESP8266.

## overview

The **NodeMCU-style board** carries an **ESP8266** module, a Wi-Fi chip under a metal can. It works at **3.3 V**.

Its pins are labelled D0 to D8, but the chip knows them by other numbers. In a Program, write `D5` and the board turns it into the right number for you.

It has just one analog input, **A0**.

## components

- **NodeMCU-style board**: across the breadboard.
- **Resistor**: 100 Ω.
- **LED**: wired to D5 and GND.

## circuit

Press **Run**. The LED blinks once a second.

The board's own blue LED is on D4, and it lights when D4 is LOW. Change `D5` to `D4` in the Program and watch it.

## maths

When the pin is on, it sits at 3.3 V. The LED uses about 2 V, so the resistor has the rest:

$$ V_R = 3.3 − 2 = {{ 3.3 - 2 : V }} $$

The current through the resistor, and so the LED, is:

$$ I = V_R / R = {{ 3.3 - 2 }} / {{ r.resistance }} = {{ (3.3 - 2) / r.resistance : A }} $$

That is safe for the LED and the pin. Try a 200 Ω resistor: half the current, and a dimmer LED.

## deeper:active-low

An "active low" LED lights when its pin is LOW. Its other leg joins 3.3 V, so current flows only when the pin pulls down to 0 V.
