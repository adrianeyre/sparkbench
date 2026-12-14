<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **IRF9540** is a P-channel MOSFET. It works the other way up from an N-channel one. It turns on when its gate is pulled well below its source. So it switches the + side of a load, which is called high-side switching.

It comes in a TO-220 body with a metal tab. With the writing towards you and the legs down, the legs are gate, drain and source. The metal tab is joined to the drain.

Wire the source to + and the load from the drain to ground. A resistor from the gate to the source holds it off. Pull the gate about 10 V lower to turn it on.

A board Pin can't do that by itself when the supply is above the board's own voltage. Use a small N-channel MOSFET or an NPN transistor to pull the gate down.
