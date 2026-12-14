<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **USB-seriell-adapter** (ofte kalt en FTDI-adapter, etter brikken til én produsent) gjør datamaskinens USB om til en seriellport. Med den kan du laste opp Programmer til, og bruke seriellmonitoren med, et kort som ikke har egen USB, som det Pro Mini-lignende kortet.

Koble den på kryss: adapterens **TXD** (det den sender) til kortets RX, dens **RXD** (det den mottar) til kortets TX, og **GND** til GND. VCC på den kan gi strøm til kortet. En jumper-innstilling velger 5 V eller 3,3 V for VCC og signalnivåene: velg det samme som kortet, for 5 V inn i et 3,3 V-kort ødelegger det.

DTR-pinnen går LOW når datamaskinen åpner porten, og det tilbakestiller kortet så det er klart for et nytt Program.
