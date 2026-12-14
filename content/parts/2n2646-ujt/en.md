<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **2N2646** is a unijunction transistor, or UJT. It has an emitter and two bases. When the emitter voltage reaches about 0.65 of the voltage between the two bases, it fires. It lets a burst of current through, then snaps off again.

It comes in a small metal can with three legs: emitter (E), base 1 (B1) and base 2 (B2). Wire B2 to + through a resistor and B1 to ground through a small resistor.

It is used to make pulses. A capacitor on the emitter charges through a resistor until the UJT fires and empties it into B1. Then it starts again. Each pulse can fire an SCR or a TRIAC.

Bigger resistors or capacitors make the pulses slower.
