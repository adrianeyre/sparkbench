<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **water-flow sensor** sits in a water pipe. The water turns a small rotor with a magnet in it, and a Hall sensor outside the pipe switches each time the magnet passes.

Its yellow wire pulses 7.5 times a second for every litre a minute, so 450 pulses are one litre. A board counts the pulses, usually with an interrupt. Red is power (5 to 18 V) and black is ground. It stands on the Bench.

It is used in water meters, tank fillers and plant waterers.
