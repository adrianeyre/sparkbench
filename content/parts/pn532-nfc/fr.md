<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module PN532** lit les badges **NFC à 13,56 MHz** et les cartes MIFARE, les mêmes badges que le RC522, et peut lire le numéro de chaque badge (son UID) et sa mémoire. Son antenne imprimée est la bobine devant laquelle tu tiens un badge.

Il peut parler de trois façons, choisies avec ses deux **interrupteurs DIP** (le réglage **Interface**) : **I2C** sur SDA et SCL à l'adresse **0x24**, **SPI** sur le connecteur à 8 broches (SCK, MISO, MOSI et SS), ou **UART** à 115200 bauds avec TXD sur la broche SDA et RXD sur SCL. Le programme doit utiliser la même façon que les interrupteurs.

Grâce à son régulateur, il fonctionne en **3,3 V ou 5 V**. Utilise le stimulus **Badge devant le lecteur** pour choisir aucun badge, une carte, un porte-clés ou une carte inconnue. Il convient aux serrures de porte, aux lecteurs du genre paiement sans contact et à la lecture d'autocollants NFC.
