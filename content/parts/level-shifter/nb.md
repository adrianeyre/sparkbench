<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **nivåskifter** lar 5 V-logikk og 3,3 V-logikk snakke trygt sammen. Denne har fire kanaler, og signalene kan gå begge veier.

Den er et lite kort med en lavspent side (LV) og en høyspent side (HV). Koble LV til 3,3 V, HV til 5 V og jord til begge. Hver kanal bruker én transistor med en pull-up-motstand på hver side, så hver side hviler på sin egen forsyning.

Bruk den hver gang et 5 V-kort og et 3,3 V-kort skal dele signaler, slik at 5 V aldri når 3,3 V-pinnene.
