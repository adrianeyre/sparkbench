<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**433 MHz-senderen** er den sendende halvdelen av den billigste radiolinken som finnes. Mens DATA-pinnen er HIGH, sender den en radiobærebølge på 433 MHz; mens DATA er LOW, er den stille. Å slå bærebølgen av og på slik kalles amplitudeskiftmodulering (ASK), eller av-på-modulering.

Det er et lite, firkantet grønt kort med tre pinner: DATA, VCC og GND. VCC tar 3 til 12 V, og flere volt sender lenger. Den runde metallboksen er SAW-resonatoren som låser frekvensen. En ledning på 17 cm loddet til ANT-puten (en fjerdedel av bølgelengden) gjør rekkevidden mye lengre.

Alene slår den bare en bærebølge av og på, så et kort bruker RadioHead-biblioteket (`RH_ASK`) til å gjøre en melding om til en serie pulser med et startmønster og en kontrollsum. En 433 MHz-mottaker på samme frekvens hører den. De samme modulene finnes også for 315 MHz; et 315 MHz-par kan ikke høre et 433 MHz-par. De passer til trådløse dørklokker, fjernbrytere og enkle sensorfyrer.
