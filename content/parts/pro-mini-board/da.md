<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i Pro Mini-stil** er et lillebitte board bygget omkring ATmega328P, den samme chip som boardet i Uno-stil, men uden USB-stik og uden USB-til-seriel-chip. Det gør det lille og billigt til byggerier, hvor boardet bliver siddende indeni.

For at uploade et program eller bruge den serielle monitor skal du forbinde en **USB-seriel-adapter** til dets sekstiftede programmeringsliste: adapterens TXD til boardets RXI, dens RXD til boardets TXO og GND til GND. Uden en adapter går boardets serielle tekst ingen steder hen.

Giv det strøm med stabile 5 V eller 3,3 V på VCC eller med 6–12 V på RAW gennem dets egen regulator. Dets indstilling vælger 5 V eller 3,3 V. Over 5,5 V på VCC, over 12 V på RAW eller strøm den forkerte vej ødelægger det.
