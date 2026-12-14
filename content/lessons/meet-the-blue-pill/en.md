<!-- Lesson. Words only: the circuit is in the JSON. -->

## title

Meet the Blue Pill-style board

## summary

A small 3.3 V board built round an STM32 chip.

## overview

The **Blue Pill-style board** is small and blue, with an **STM32F103** chip. It works at **3.3 V**, and is quick for its size.

Its pins are named by port and number: PA0 to PA15, PB0 to PB15, and a few PC pins. Its own LED is on **PC13**, and lights when PC13 is LOW.

Some of its pins can take 5 V on their inputs. The datasheet lists them.

## components

- **Blue Pill-style board**: across the middle of the breadboard.
- **Resistor**: 100 Ω.
- **LED**: wired to PB0 and GND.

## circuit

Press **Run**. The LED blinks once a second.

Select the board and press **F** to find its two yellow boot jumpers. They choose what runs when it starts.

## maths

When the pin is on, it sits at 3.3 V. The LED uses about 2 V, so the resistor has the rest:

$$ V_R = 3.3 − 2 = {{ 3.3 - 2 : V }} $$

The current through the resistor, and so the LED, is:

$$ I = V_R / R = {{ 3.3 - 2 }} / {{ r.resistance }} = {{ (3.3 - 2) / r.resistance : A }} $$

That is safe for the LED and the pin. Try a 200 Ω resistor: half the current, and a dimmer LED.

## deeper:five-volt-tolerant

A pin marked FT is "five-volt tolerant": its input survives 5 V even though the chip runs at 3.3 V. Other pins do not. When in doubt, use a level shifter.
