## title

Tell farger med en TCS3200

## summary

En TCS3200 gjør hver lysfarge om til en strøm av pulser. Et kort tidtar dem og tenner LED-en for den sterkeste fargen.

## complete

Fargesensoren din fungerer. TCS3200 har fire fargefiltre. Kortet velger ett med S2- og S3-pinnene og måler hvor lenge OUT forblir lav. En kortere puls betyr mer av den fargen. Kortet tenner den røde, grønne eller blå LED-en for den sterkeste.

## step:add-sensor

Legg til en **TCS3200 fargesensor**. Dens S0-, S1-, S2- og S3-pinner går til kortets pinner **D4**, **D5**, **D6** og **D7**. Dens OUT går til **D8**. Dens VCC går til kortets **5V**-pinne og dens GND ved den svarte ledningen.

## step:show-red

Trykk på **Kjør**. Kortet skriver ut en pulslengde for hver farge. Velg så sensoren og velg forhåndsinnstillingen **Moden tomat** for dens **Farge**. Den røde LED-en tennes.

## tip:show-red

Trykk på **Kjør**, velg så sensoren og velg forhåndsinnstillingen **Moden tomat** for **Farge**.

## hint:needs-sensor

Dra en **TCS3200 fargesensor** fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:vcc-not-to-5v

Sensorens VCC må dele kolonne med kortets **5V**-pinne.

## hint:gnd-not-to-minus

Sensorens GND må dele kolonne med den svarte ledningen.

## hint:s0-not-on-d4

Sensorens S0 må dele kolonne med kortets **D4**-pinne.

## hint:s3-not-on-d7

Sensorens S3 må dele kolonne med kortets **D7**-pinne.

## hint:out-not-on-d8

Sensorens OUT må dele kolonne med kortets **D8**-pinne.

## hint:no-reading

Kortet har ikke skrevet ut noen fargemåling. Trykk på **Kjør** og sjekk ledningene fra sensoren.

## hint:red-lit

Strømmen i den røde LED-en er ikke riktig ennå.

## hint:colour-not-red

Den røde LED-en er mørk. Velg sensoren og velg forhåndsinnstillingen **Moden tomat** for **Farge** mens kretsen kjører.

## deeper:pulse-timing

TCS3200 gjør lys om til en firkantbølge. Jo mer lys av den valgte fargen, desto raskere bølge. S0- og S1-pinnene skalerer bølgen ned, slik at et kort kan følge den. Kortet måler hvor lenge OUT forblir lav: en kort puls er en rask bølge, og en rask bølge er en sterk farge.
