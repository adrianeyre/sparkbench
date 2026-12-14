<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **binary counter** counts pulses. The 74HC393 holds two 4-bit counters. Each counts from 0 to 15 in binary, going up by one on each falling clock edge, then starts again at 0.

It is a 14-pin chip with a notch or dot marking pin 1. Each counter has a clock input, a reset pin that you hold low to count, and four outputs.

Use it to count clock pulses, to divide a frequency, or to light a row of LEDs that count in binary.
