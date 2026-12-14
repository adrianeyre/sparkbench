<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Pi-style single-board computer** is a small but complete computer, built around the BCM2711 chip. Here it runs one Python program after a short start-up.

It sits beside the breadboard. Its header pins work at 3.3 V and use BCM numbers, so GPIO 17 is LED(17) in code. It also has a USB socket you can join to another board's.

Use it to run Python that drives LEDs, buttons and motors with the gpiozero library, and to talk to a microcontroller board over USB using serial.
