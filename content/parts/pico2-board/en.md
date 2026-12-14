<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Pico 2-style board** is the faster follow-up to the Pico-style board. It has the RP2350 chip, the same 40 pins in the same order and the same 3.3 V logic, so a Circuit built for the Pico works here too. Its own LED is on GP25.

Its big difference is that most GPIO pins are 5 V tolerant: a 5 V signal from a sensor can go straight into a pin without hurting it. The analog pins GP26, GP27 and GP28 are not, so keep 5 V away from them. It still drives its outputs at 3.3 V.

Use it for MicroPython or C projects that need more speed, or that read 5 V sensors such as an ultrasonic distance sensor's echo.
