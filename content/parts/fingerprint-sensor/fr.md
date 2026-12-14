<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **lecteur d'empreintes optique** photographie un doigt à travers un prisme en verre et transforme ses crêtes en un modèle qu'il peut comparer. Il garde jusqu'à 127 modèles dans sa propre mémoire et parle à une carte en série à 57600 bauds, avec les paquets qu'envoie la bibliothèque Adafruit Fingerprint.

Ses fils sont V+ (3,6–6 V), TX, RX, GND, WAKEUP et 3.3VT. Croise les lignes série : le TX de la carte va au RX du lecteur, et le TX du lecteur au RX de la carte. WAKEUP passe à l'état haut tant qu'un doigt est sur la vitre. Dans ce simulateur, sa mémoire commence avec deux doigts enregistrés : A en n°1 et B en n°2.

Choisis le **Doigt sur la vitre** pendant une exécution : aucun doigt, A, B ou C, un inconnu jusqu'à ce qu'un programme l'enregistre en le lisant deux fois et en gardant le modèle.
