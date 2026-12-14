<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **IRLZ44N** is a big N-channel MOSFET for heavy loads. It is a logic-level part. That means 5 V from a board Pin turns it fully on. When on, it has a very low resistance, so it can carry many amps and stay cool.

It comes in a TO-220 body with a metal tab. With the writing towards you and the legs down, the legs are gate, drain and source. The metal tab is joined to the drain.

Use it to switch motors, LED strips and heaters. Put it on the low side: source to ground, and the load between the drain and +. Add a 10 kΩ resistor from the gate to the source, and a small resistor between the board Pin and the gate.

A motor or a relay coil also needs a diode across it, to catch the kick when it turns off.
