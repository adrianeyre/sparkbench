## title

Tæl farver med en TCS3200

## summary

En TCS3200 laver hver farve lys om til en strøm af pulser. Et print tidsmåler dem og tænder LED'en for den stærkeste farve.

## complete

Din farvesensor virker. TCS3200 har fire farvefiltre. Printet vælger ét med S2- og S3-benene og måler, hvor længe OUT bliver lav. En kortere puls betyder mere af den farve. Printet tænder den røde, grønne eller blå LED for den stærkeste.

## step:add-sensor

Tilføj en **TCS3200 farvesensor**. Dens S0-, S1-, S2- og S3-ben går til printets ben **D4**, **D5**, **D6** og **D7**. Dens OUT går til **D8**. Dens VCC går til printets **5V**-ben og dens GND ved den sorte ledning.

## step:show-red

Tryk på **Kør**. Printet skriver en pulslængde ud for hver farve. Markér så sensoren og vælg forudindstillingen **Moden tomat** for dens **Farve**. Den røde LED tænder.

## tip:show-red

Tryk på **Kør**, markér så sensoren og vælg forudindstillingen **Moden tomat** for **Farve**.

## hint:needs-sensor

Træk en **TCS3200 farvesensor** fra skuffen **Dele**.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:vcc-not-to-5v

Sensorens VCC skal dele kolonne med printets **5V**-ben.

## hint:gnd-not-to-minus

Sensorens GND skal dele kolonne med den sorte ledning.

## hint:s0-not-on-d4

Sensorens S0 skal dele kolonne med printets **D4**-ben.

## hint:s3-not-on-d7

Sensorens S3 skal dele kolonne med printets **D7**-ben.

## hint:out-not-on-d8

Sensorens OUT skal dele kolonne med printets **D8**-ben.

## hint:no-reading

Printet har ikke skrevet nogen farvemåling ud. Tryk på **Kør** og tjek ledningerne fra sensoren.

## hint:red-lit

Den røde LED's strøm er ikke rigtig endnu.

## hint:colour-not-red

Den røde LED er mørk. Markér sensoren og vælg forudindstillingen **Moden tomat** for **Farve**, mens kredsløbet kører.

## deeper:pulse-timing

TCS3200 laver lys om til en firkantbølge. Jo mere lys af den valgte farve, jo hurtigere bølge. S0- og S1-benene skalerer bølgen ned, så et print kan følge den. Printet måler, hvor længe OUT bliver lav: en kort puls er en hurtig bølge, og en hurtig bølge er en stærk farve.
