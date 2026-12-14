<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**nRF24L01** er en liten 2,4 GHz radio. Den sender korte meldinger, opptil 32 byte hver, til andre nRF24L01-moduler over et rom. Et kort setter den opp og gir den meldinger over SPI (CE, CSN, SCK, MOSI og MISO). IRQ-pinnen går LOW når en melding kommer inn eller en sending er ferdig.

To radioer hører hverandre bare når de er enige om alt: samme kanal (0 til 125), samme datahastighet (250 kbps, 1 Mbps eller 2 Mbps), samme nyttelaststørrelse, og en fem-byte adresse som senderen skriver til og mottakeren har en lesepipe åpen på. Mottakeren må lytte. Når en melding kommer gjennom, sender mottakeren en bekreftelse tilbake, så senderen vet at den kom fram.

Den går bare på 3,3 V: 5 V skader den, selv om signalpinnene tåler nivåene til et 5 V-kort. Sending trekker korte strømstøt, så sett en 10 µF kondensator over VCC og GND rett ved modulen. Uten en tilbakestiller radioen seg eller mister meldinger. 2×4-kontakten passer ikke i et koblingsbrett, så den ligger på Benken og du kobler til pinnene.
