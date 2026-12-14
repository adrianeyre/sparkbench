<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **Binärzähler 74HCT393** enthält zwei getrennte 4-Bit-Zähler. Jeder zählt Impulse an seinem Takteingang binär von 0 bis 15 und beginnt dann wieder bei 0.

Es ist ein Chip mit 14 Pins und einer Kerbe am Ende von Pin 1. Jeder Zähler hat einen Takteingang, einen Reset-Pin, der ihn bei high auf 0 zurücksetzt, und vier Ausgänge. Der Zählerstand steigt, wenn der Takt von high auf low fällt. HCT-Chips laufen mit 5 V und akzeptieren TTL-Signalpegel.

Jeder Ausgang läuft mit halber Geschwindigkeit des vorherigen, das ist praktisch, um einen Takt herunterzuteilen.
