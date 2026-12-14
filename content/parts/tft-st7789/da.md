<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TFT-skærm** viser fulde farver. Denne er 1,3 tommer, kvadratisk, med 240 gange 240 pixels på et IPS-panel, så den ser skarp ud fra alle vinkler.

Den taler over SPI på SCL (clocken) og SDA (dataene). DC siger kommando eller data, og RES genstarter den. Dette modul har **intet CS-ben**, så den lytter altid: Den kan ikke dele sine SPI-ledninger med en anden enhed. BLK slukker baggrundslyset, når den trækkes lav; lader du den være åben, forbliver det tændt.

Hver pixel er en 16-bit RGB565-farve. IPS-paneler skal have kommandoen "invert" for at vise ægte farver, og den sender biblioteket for dig.

Den bruges til klare målere, urskiver og billeder.
