<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MOC3021** ist ein Opto-TRIAC. Im Chip leuchtet eine Infrarot-LED auf einen winzigen TRIAC. Etwa 15 mA durch die LED zünden den TRIAC. Zwischen den beiden Hälften gibt es keinen Draht, nur Licht.

Er ist ein Chip mit 6 Pins, ein Punkt markiert Pin 1. Pin 1 ist die Anode der LED und Pin 2 ihre Kathode. Pin 4 und 6 sind der TRIAC. Pin 3 und 5 werden nicht genutzt. Die LED braucht einen Widerstand in Reihe.

Nutze ihn, damit ein Board-Pin einen größeren TRIAC zünden kann, etwa einen BT136, der eine Netzlampe schaltet. Die Lichtstrecke hält das Board vom Stromnetz getrennt.

Auf der Werkbank ist das eine Simulation, du kannst es also gefahrlos ausprobieren. Arbeite niemals am echten Stromnetz. Es kann tödlich sein.
