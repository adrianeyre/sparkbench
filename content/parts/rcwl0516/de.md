<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **RCWL-0516** ist ein Mikrowellen-Radar-Bewegungssensor. Er sendet ein schwaches Funksignal mit etwa 3 GHz aus und lauscht auf die winzige Frequenzänderung, die ein sich bewegender Mensch verursacht. Er sieht durch dünne Wände, Kunststoff und Holz, sodass er in einer Box versteckt werden kann.

Er sitzt auf einer langen grünen Platine mit fünf Pins: 3V3, GND, OUT, VIN und CDS. Versorge ihn über VIN mit 4 bis 28 V; der 3V3-Pin gibt die eigenen 3,3 V der Platine für eine kleine Last ab. OUT geht mit 3,3 V auf HIGH, wenn er Bewegung sieht, und bleibt nach dem Ende der Bewegung etwa 2 s auf HIGH. Zieh CDS auf LOW, um die Erkennung abzuschalten, so wie es ein dort angebrachter Lichtsensor bei Tageslicht tut.

Er reicht etwa 7 m weit und kann nicht sagen, wie weit die Bewegung entfernt ist. Er eignet sich für versteckte Bewegungsmelder, automatische Lichter und Alarme.
