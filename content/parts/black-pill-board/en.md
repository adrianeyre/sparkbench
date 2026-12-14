<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Black Pill-style board** is a fast 3.3 V board built around the STM32F411, an ARM Cortex-M4 chip running at 100 MHz. It looks like the Blue Pill-style board but has a USB-C socket, more memory and a user button marked KEY.

Its pins are named by port, such as PA0 and PB7. Pins marked FT can take 5 V; the others cannot. Its blue LED on PC13 lights when the pin is LOW, and its KEY button is wired to PA0.

It runs C or MicroPython, where pins are named like "C13" or "A0".
