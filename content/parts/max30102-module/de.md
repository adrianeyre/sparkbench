<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MAX30102** strahlt rotes und infrarotes Licht in eine Fingerspitze und misst, wie viel zurückkommt. Jeder Herzschlag drückt etwas mehr Blut in den Finger, das etwas mehr Licht aufsaugt, der Messwert sinkt also im Takt deines Pulses.

Er spricht über I2C mit einem Board, Adresse 0x57, und hält seine Messwerte in einer Warteschlange mit 32 Samples. Ein Programm findet den Herzschlag in den Infrarot-Messwerten und vergleicht Rot mit Infrarot, um SpO₂ zu schätzen, also wie viel Sauerstoff das Blut trägt.

Er wird in Pulsoximetern, Pulsmessern und Fitnessgeräten eingesetzt. Ein simulierter Finger ersetzt nie ein echtes medizinisches Gerät.
