<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Geiger counter** counts ionising radiation. Its long glass Geiger–Müller tube is filled with gas at 400 V: each particle that passes through makes a tiny avalanche of current, which the board turns into a click on its buzzer, a blink of its LED and a pulse on its output.

Its three-pin header has GND, 5V and VIN. Despite its name, VIN is the output: pulled up, it goes low for about 100 µs for each count. Wire it to a board Pin and count the falling edges with an interrupt. Counts come at random: about 151.5 a minute for each µSv/h, so background radiation (about 0.1 µSv/h) gives around 15 a minute.

Set the **Radiation level** in µSv/h during a Run.
