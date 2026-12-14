<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **ATmega328P** is the microcontroller on an Arduino Uno, on its own in a 28-pin chip. It runs the same Programs, in C or Python, using the same Pin numbers D0 to D13 and A0 to A5.

On a breadboard you must give it what the Uno's board gives it: 5 V on VCC (Pin 7) and AVCC (Pin 20), GND on Pins 8 and 22, and a 10 kΩ pull-up from RESET (Pin 1) to 5 V.

Its **Clock** Setting is **Internal 8 MHz**, which needs nothing else, or **External crystal**: then it needs a 16 MHz crystal across XTAL1 and XTAL2 (Pins 9 and 10), with a 22 pF capacitor from each to GND.
