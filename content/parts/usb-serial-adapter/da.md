<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **USB-seriel-adapter** (tit kaldt en FTDI-adapter efter én producents chip) gør computerens USB til en seriel port. Den lader dig uploade programmer til og bruge den serielle monitor med et board, der ikke selv har USB, som boardet i Pro Mini-stil.

Forbind den på kryds: adapterens **TXD** (det, den sender) til boardets RX, dens **RXD** (det, den modtager) til boardets TX og **GND** til GND. Dens VCC kan give boardet strøm. En jumperindstilling vælger 5 V eller 3,3 V til VCC og signalniveauerne: Vælg det samme som boardet, for 5 V ind i et 3,3 V-board ødelægger det.

Dens DTR-ben går LOW, når computeren åbner porten, hvilket nulstiller boardet, så det er klar til et nyt program.
