<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **nRF24L01** est une petite radio 2,4 GHz. Il envoie de courts messages, jusqu'à 32 octets chacun, à d'autres modules nRF24L01 à travers une pièce. Une carte le configure et lui passe les messages en SPI (CE, CSN, SCK, MOSI et MISO). Sa broche IRQ passe à LOW quand un message arrive ou qu'un envoi se termine.

Deux radios ne s'entendent que si elles sont d'accord sur tout : le même canal (0 à 125), le même débit (250 kbps, 1 Mbps ou 2 Mbps), la même taille de données, et une adresse de cinq octets sur laquelle l'émetteur écrit et pour laquelle le récepteur a un tuyau de lecture ouvert. Le récepteur doit écouter. Quand un message passe, le récepteur renvoie un accusé de réception, donc l'émetteur sait qu'il est arrivé.

Il fonctionne uniquement en 3,3 V : 5 V l'abîme, même si ses broches de signal acceptent les niveaux d'une carte 5 V. L'envoi consomme de courtes rafales de courant, donc mets un condensateur de 10 µF entre VCC et GND tout contre le module. Sans lui, la radio se réinitialise ou perd des messages. Son connecteur 2×4 ne rentre pas sur une plaque d'essai, donc il se pose sur l'Établi et tu câbles ses broches.
