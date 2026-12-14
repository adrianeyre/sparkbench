<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**nRF24L01** er en lille 2,4 GHz-radio. Den sender korte beskeder, op til 32 bytes hver, til andre nRF24L01-moduler på tværs af et rum. Et kort sætter den op og giver den beskeder over SPI (CE, CSN, SCK, MOSI og MISO). Dens IRQ-pin går LAV, når en besked ankommer, eller en afsendelse er færdig.

To radioer kan kun høre hinanden, når de er enige om alt: den samme kanal (0 til 125), den samme datahastighed (250 kbps, 1 Mbps eller 2 Mbps), den samme nyttelaststørrelse og en adresse på fem bytes, som afsenderen skriver til, og som modtageren har en læsepipe åben på. Modtageren skal lytte. Når en besked kommer igennem, sender modtageren en kvittering tilbage, så afsenderen ved, at den nåede frem.

Den kører kun på 3,3 V: 5 V ødelægger den, selvom dens signalpins accepterer niveauerne fra et 5 V-kort. Afsendelse trækker korte strømstød, så sæt en 10 µF-kondensator over VCC og GND lige ved modulet. Uden den nulstiller radioen sig eller taber beskeder. Dens 2×4-stikliste passer ikke i et fumlebræt, så den sidder på værkbænken, og du kobler til dens pins.
