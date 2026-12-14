<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **GUVA-S12SD** is an ultraviolet light sensor. Its photodiode is made of gallium nitride, which only responds to UV-A and UV-B light (about 240 to 370 nm), so ordinary lamps and visible sunlight don't fool it. An op-amp on the board turns its tiny current into a voltage.

The board has three pins: GND, VCC and OUT. It runs from 2.5 V to 5 V. OUT gives about **0.1 V for each step of the UV index**, so a reading of 0.5 V means UV index 5. A board reads it with `analogRead`; there is no library to learn.

It suits UV index meters, sun-cream reminders and weather stations.
