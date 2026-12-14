<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **BPW34 photodiode** is a flat light sensor with a big square window. Light that falls on it makes a small current.

Wire it backwards: the cathode (K) to +, and the anode (A) through a resistor to GND. Then its current grows with the light. In a bright room it is about 70 µA. With 10 kΩ, that is about 0.7 V across the resistor, which analogRead can measure.

On its own, with nothing else in the circuit, it makes about 0.35 V in bright light, like a tiny solar cell.

On the Bench, drag up or down on it during a Run to change the light.
