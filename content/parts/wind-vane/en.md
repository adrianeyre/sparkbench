<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **wind vane** tells which way the wind is blowing. Its tail turns a magnet over eight reed switches, each with its own resistor; between two switches both close, so it has 16 positions, each with its own resistance, from 688 Ω to 120 kΩ.

It has two wires, A and B. Put a 10 kΩ resistor from one wire to 5 V and the other wire to GND, and read the middle on an analog Pin: each direction gives its own voltage. Match the reading to the nearest value in a table of the 16 directions (north is 33 kΩ, east 1 kΩ, south 3.9 kΩ, west 120 kΩ).

Set the **Wind direction** in steps of 22.5° during a Run; it snaps to the nearest of its 16 directions.
