<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **micro:bit-style board** is a 3.3 V board made for learning. On its front are 25 red LEDs in a 5 × 5 grid and two buttons, A and B. Inside are an accelerometer, which feels tilt and shakes, a compass and a temperature sensor. During a Run you set the tilt, shake, compass heading and temperature with its Stimuli.

Its pins are gold pads along the bottom edge. The big rings, 0, 1, 2, 3V and GND, are the easy ones to wire; the small pads are the other pins. It sits on the Bench beside the breadboard. Keep 5 V away from its pins.

You program it in MicroPython: start with `from microbit import *`, then `display.show(Image.HEART)`, `button_a.is_pressed()` or `accelerometer.get_x()`.
