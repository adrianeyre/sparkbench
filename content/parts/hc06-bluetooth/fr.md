<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **HC-06** est un module série Bluetooth, le cousin plus simple du HC-05. Relie-le au port série d'une carte : ce que la carte envoie sur TX passe par Bluetooth jusqu'à un téléphone, et ce que le téléphone envoie arrive sur le RX de la carte, à 9600 bauds.

Il a quatre broches (VCC, GND, TXD et RXD) là où le HC-05 en a six : il n'y a ni EN ni STATE. Il ne peut être qu'esclave, donc il attend qu'un téléphone ou un HC-05 maître se connecte à lui ; il ne peut jamais lancer une liaison lui-même. VCC accepte de 3,6 à 6 V et RXD et TXD fonctionnent en 3,3 V, donc le TX d'une carte en 5 V passe par un pont diviseur (1 kΩ et 2 kΩ) avant RXD.

Il répond aux commandes AT chaque fois que rien n'est connecté, sans bouton à presser. Ses réponses n'ont pas de fin de ligne : `AT` donne OK, et `AT+NAMEROBOT` le renomme et donne OKsetname. Il convient aux projets commandés par téléphone où la carte attend simplement qu'on se connecte.
