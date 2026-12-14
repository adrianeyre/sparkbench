<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module LoRa** est une radio longue portée. Il utilise une puce comme le SX1278 ou le RFM95, et étale chaque paquet sur une large bande en « chirps » qui montent, pour qu'un tout petit signal puisse quand même être entendu : quelques kilomètres en rase campagne, avec une pile qui dure des mois. En échange, il est lent : il n'envoie que quelques centaines d'octets par seconde.

La carte a huit broches : GND, 3.3V, MISO, MOSI, SCK et NSS pour le SPI, RST pour le réinitialiser, et DIO0, qui passe à HIGH quand un paquet a été envoyé ou est arrivé. Il fonctionne uniquement en 3,3 V. La radio est sous le capot métallique de blindage, et le ressort enroulé est son antenne.

Deux modules LoRa ne s'entendent que s'ils partagent quatre choses : la fréquence (comme 433 MHz), le facteur d'étalement (de 7 à 12 : plus haut, c'est plus lent mais ça va plus loin), la largeur de bande (comme 125 kHz) et le mot de synchronisation (0x12, sauf si les deux programmes le changent). La bibliothèque `LoRa` en C et le module `lora` en Python les règlent. Il convient aux stations météo, aux capteurs dans les champs et aux balises.
