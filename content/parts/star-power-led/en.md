<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **power LED** is a very bright LED. It sits on a round aluminium star that carries its heat away.

Choose 1 W or 3 W in Properties. A 1 W LED runs at 350 mA, and a 3 W LED at about 700 mA. That is far more than a board Pin can give.

Always limit its current. From 9 V, an 18 Ω, 5 W resistor gives about 350 mA for 1 W. Switch it with a transistor or a MOSFET.

With nothing to limit the current, it burns out at once.
