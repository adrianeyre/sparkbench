<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC245** passes eight signals between two sides, A and B. It is called a bus transceiver.

When DIR is high, B0 to B7 copy A0 to A7. When DIR is low, A copies B. Each output is strong, so it can boost weak signals.

When OĒ is high, it lets go of both sides. Then other chips can use the same wires. That is how many chips share one data bus.

It runs from 2 V to 6 V, and has 20 Pins.
