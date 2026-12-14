<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**433 MHz-modtageren** er den lyttende halvdel af 433 MHz-radioforbindelsen. Når en 433 MHz-sender på samme frekvens sender, kopierer modtageren dens pulser til sit DATA-ben, så det modtagende board ser de samme HIGH og LOW, som det sendende board lavede.

Det er et langt grønt print med fire ben: VCC, DATA, DATA og GND (de to DATA-ben er forbundet). Det skal have 5 V: under ca. 4,5 V hører den ingenting. Dens grønne spole med messingkernen tuner den, og dens LM358-chip gør det svage radiosignal til rene logikniveauer. En ledning på 17 cm i ANT-hullet hjælper.

Når intet sender, skruer modtageren helt op for forstærkningen, og DATA snakker løs med tilfældig støj. Derfor bruger et program RadioHead-biblioteket (`RH_ASK`): det venter på et startmønster, afkoder beskeden og tjekker dens kontrolsum, så støjen ignoreres. Sender og modtager skal bruge samme hastighed, f.eks. 2000 bit i sekundet. Den passer til dørklokker, fjernbetjeninger og sensorfyr.
