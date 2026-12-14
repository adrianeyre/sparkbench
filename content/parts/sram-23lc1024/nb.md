<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**23LC1024** er en minnebrikke: 1 Mbit statisk RAM, som er 131072 byte. Et kort lagrer byte i den og leser dem tilbake over SPI. Som all RAM glemmer den alt når strømmen går.

Det er en brikke med 8 pinner som går på 2,5 V til 5,5 V. CS, SCK, SI og SO er SPI-pinnene. **HOLD** må kobles til HIGH, ellers tar brikken pause og overser klokken. For å skrive trekker du CS LOW og sender 0x02, en adresse på tre byte, og så dataene. For å lese sender du 0x03 og adressen, og fortsetter så å klokke for å få bytene tilbake. I den vanlige sekvensielle modusen teller adressen opp av seg selv, så en lang blokk med byte går i én melding.

Den gir et lite kort mye mer minne enn det har inni seg, til lydklipp, skjermbuffere eller en logg med målinger.
