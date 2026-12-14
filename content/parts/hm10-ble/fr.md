<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **HM-10** est un module série Bluetooth Low Energy (BLE, ou Bluetooth 4.0). Comme le HC-05, il transmet le port série d'une carte à 9600 bauds vers un téléphone, ou vers un autre HM-10, mais il utilise le Bluetooth basse consommation plus récent, auquel les téléphones parlent via des applis et qui consomme beaucoup moins d'énergie.

Comme le BLE est un autre type de radio, un HM-10 ne peut pas se connecter à un HC-05 ou à un HC-06. Il a six broches : STATE (HIGH tant qu'il est connecté), VCC, GND, TXD, RXD et BRK. Mettre BRK à LOW coupe la liaison. VCC accepte de 3,6 à 6 V et RXD et TXD sont en 3,3 V, donc le TX d'une carte en 5 V a besoin d'un pont diviseur.

Il répond aux commandes AT tant que rien n'est connecté : `AT+NAME?` donne OK+NAME: suivi de son nom, et `AT+ROLE1` en fait un central (maître) qui se connecte à un autre HM-10 portant le même nom. Il convient aux applis de téléphone et aux projets sur pile.
