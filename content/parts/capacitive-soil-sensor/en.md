<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **capacitive soil-moisture sensor** measures how wet the soil is without any bare metal touching it. Its probe is a capacitor: wet soil raises the capacitance, and the board's timer circuit turns that into a voltage.

Its output **AOUT** goes down as the soil gets wetter, about 3 V in dry air and 1.2 V in water on a 5 V supply. That is the other way round from the resistive probe. Because nothing bare is in the soil, it doesn't corrode.

It is used in plant waterers and garden monitors.
