<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **4-digit 7-segment display** holds four digits in one block, on just 12 pins. On this common anode version, each digit has its own common pin (D1 to D4), joined to the anodes of its eight LEDs. The segment pins (a to g and dp) are shared by all four digits.

That is the difference from the common cathode version: here a digit is chosen by driving its pin **high**, and a segment lights when its pin is driven **low**. A Program written for one won't show the right thing on the other until the levels are swapped.

To show four different digits, **multiplex**: choose one digit, set its segments, wait a few milliseconds, then move on. Done fast enough, your eye blends them into a steady number. Put a resistor on each segment pin.

It is used for clocks, timers and counters.
