<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC573** holds eight latches. Each one remembers one bit.

While LE is high, Q0 to Q7 copy D0 to D7. When LE goes low, the Q outputs hold what they had. So you can grab a number from busy wires and keep it.

When OĒ is high, the outputs let go, but the latches still remember.

It runs from 2 V to 6 V, and has 20 Pins. The inputs are along one side and the outputs along the other.
