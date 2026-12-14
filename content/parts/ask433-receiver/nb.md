<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**433 MHz-mottakeren** er den lyttende halvdelen av 433 MHz-radiolinken. Når en 433 MHz-sender på samme frekvens sender, kopierer mottakeren pulsene til DATA-pinnen sin, så kortet som tar imot ser de samme HIGH og LOW som kortet som sendte lagde.

Det er et langt grønt kort med fire pinner: VCC, DATA, DATA og GND (de to DATA-pinnene er koblet sammen). Det trenger 5 V: under omtrent 4,5 V hører det ingenting. Den grønne spolen med messingkjernen stiller den inn, og LM358-brikken gjør det svake radiosignalet om til rene logiske nivåer. En ledning på 17 cm i ANT-hullet hjelper.

Når ingenting sender, skrur mottakeren forsterkningen helt opp, og DATA skravler med tilfeldig støy. Derfor bruker et program RadioHead-biblioteket (`RH_ASK`): det venter på et startmønster, dekoder meldingen og sjekker summen, så støyen blir ignorert. Sender og mottaker må bruke samme hastighet, for eksempel 2000 bit i sekundet. Den passer til dørklokker, fjernkontroller og sensorfyrer.
