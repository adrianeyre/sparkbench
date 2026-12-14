<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Meet the ESP32 DevKit-style board

## summary

A fast 3.3 V board with Wi-Fi and Bluetooth in a metal can.

## overview

The **ESP32 DevKit-style board** is wide: it covers most of the breadboard. Its chip hides under a metal can with its memory and radio. It has Wi-Fi and Bluetooth.

It works at **3.3 V**, not 5 V. An output pin is 3.3 V when on, and its inputs must never see more than 3.3 V.

Its pins are numbered by the chip's GPIO numbers, so pin D4 is `4` in a Program. Pins 34 to 39 are inputs only.

## components

- **ESP32 DevKit-style board**: across the breadboard.
- **Resistor**: 100 Ω.
- **LED**: wired to D4 and GND.

## circuit

Press **Run**. The LED blinks once a second.

With only 3.3 V, there is less voltage left for the resistor, so a smaller resistor gives the LED enough current.

## maths

When the pin is on, it sits at 3.3 V. The LED uses about 2 V, so the resistor has the rest:

$$ V_R = 3.3 − 2 = {{ 3.3 - 2 : V }} $$

The current through the resistor, and so the LED, is:

$$ I = V_R / R = {{ 3.3 - 2 }} / {{ r.resistance }} = {{ (3.3 - 2) / r.resistance : A }} $$

That is safe for the LED and the pin. Try a 200 Ω resistor: half the current, and a dimmer LED.

## deeper:adc

Its analog inputs have 12 bits, so `analogRead` gives 0 to 4095 instead of 0 to 1023. Each step is about 0.8 mV.
