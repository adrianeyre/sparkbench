<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **LoRa-module** is een radio voor lange afstand. Hij gebruikt een chip zoals de SX1278 of de RFM95, en spreidt elk pakketje over een brede band in stijgende "chirps", zodat zelfs een piepklein signaal nog te horen is: een paar kilometer in open land, op een batterij die maanden meegaat. Daar staat tegenover dat hij langzaam is: hij stuurt maar een paar honderd bytes per seconde.

De breakout heeft acht pinnen: GND, 3.3V, MISO, MOSI, SCK en NSS voor SPI, RST om hem te resetten, en DIO0, die HIGH wordt als een pakketje verzonden of aangekomen is. Hij werkt alleen op 3,3 V. De radio zit onder het metalen afschermkapje, en het opgerolde veertje is zijn antenne.

Twee LoRa-modules horen elkaar alleen als ze vier dingen delen: de frequentie (zoals 433 MHz), de spreidingsfactor (7 tot 12: hoger is langzamer maar reikt verder), de bandbreedte (zoals 125 kHz) en het syncwoord (0x12, tenzij beide programma's het veranderen). De `LoRa`-bibliotheek in C en de `lora`-module in Python stellen ze in. Hij past bij weerstations, sensoren in het veld en bakens.
