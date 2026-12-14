<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **RDM6300** lit les badges EM4100 à **125 kHz**, l'ancien type de carte et de porte-clés utilisé pour les portes et les pointeuses. Il n'a pas besoin de bibliothèque pour démarrer : quand un badge s'approche de sa bobine d'antenne plate, il envoie l'identifiant du badge par **TX** à **9600 bauds**, encore et encore tant que le badge reste là.

Chaque message fait 14 octets : **0x02** pour commencer, **10 caractères hexadécimaux** (un octet de version et l'identifiant de 4 octets), **2 caractères hexadécimaux** de somme de contrôle (les cinq octets combinés par XOR) et **0x03** pour finir. Relie son TX au RX de la carte ; son RX ne sert pas.

Il fonctionne uniquement en **5 V**. Ses badges ne sont pas les mêmes que les cartes MIFARE à 13,56 MHz : un RC522 ou un PN532 ne peut pas les lire, et lui ne peut pas lire les leurs. Utilise le stimulus **Badge devant le lecteur** pour choisir un badge. Il convient aux entrées de porte, aux pointeuses et aux distributeurs de nourriture pour animaux qui reconnaissent chaque badge.
