<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**émetteur 433 MHz** est la moitié qui envoie de la liaison radio la moins chère qui existe. Tant que sa broche DATA est HIGH, il envoie une porteuse radio à 433 MHz ; tant que DATA est LOW, il se tait. Allumer et éteindre la porteuse ainsi s'appelle la modulation par déplacement d'amplitude (ASK), ou modulation tout ou rien.

C'est une petite carte verte carrée à trois broches : DATA, VCC et GND. VCC accepte de 3 à 12 V, et plus de volts envoient plus loin. Son boîtier métallique rond est le résonateur SAW qui fixe la fréquence. Un fil de 17 cm soudé sur la pastille ANT (un quart de la longueur d'onde) allonge beaucoup la portée.

Tout seul, il ne fait qu'allumer une porteuse, donc une carte utilise la bibliothèque RadioHead (`RH_ASK`) pour transformer un message en une rafale d'impulsions avec un motif de départ et une somme de contrôle. Un récepteur 433 MHz sur la même fréquence l'entend. Les mêmes modules existent aussi en 315 MHz ; une paire 315 MHz ne peut pas entendre une paire 433 MHz. Ils conviennent aux sonnettes sans fil, aux interrupteurs à distance et aux balises de capteurs simples.
