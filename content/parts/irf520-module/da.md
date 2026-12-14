<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF520-modulet** er en MOSFET på et lille print. Den tænder og slukker for en motor, en lampe eller en LED-strip.

Forbind SIG til et ben på boardet og GND til GND. Forbind din forsyning til VIN og GND og belastningen til V+ og V−.

IRF520 skal have ca. 5 V på SIG for at tænde helt. Fra et 3,3 V-board tænder den knap nok: Der løber kun nogle få milliampere, og motoren bevæger sig næsten ikke. Til et 3,3 V-board skal du i stedet bruge en MOSFET på logikniveau.

Dens LED viser, når SIG er tændt.
