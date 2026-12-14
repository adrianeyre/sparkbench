<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Un robot Pi et Mega : le cerveau et les muscles

## summary

Laisse un ordinateur type Pi décider et une carte type Mega agir : des commandes série envoyées par le Pi font tourner deux moteurs.

## complete

Le cerveau réfléchit et les muscles bougent. Beaucoup de robots partagent le travail comme ça : un ordinateur décide, et une carte à microcontrôleur fait tourner les moteurs.

## step:add-driver

Deux cartes attendent sur l’Établi. L’**ordinateur type Pi** est le cerveau : son programme Python envoie la lettre F (en avant), puis S (stop). La **carte type Mega** est le muscle : son programme transforme chaque lettre en mouvements des moteurs. Sélectionne chacun pour le lire.

Les moteurs ont besoin de plus de courant qu’une broche de carte ne peut en donner. Alors ajoute un **module pilote de moteurs L298N** et une **pile** pour les moteurs. Relie le **+** de la pile au **12V** du pilote, son **−** au **GND** du pilote, et relie ce **GND** au **GND** du Mega.

## step:control-wires

Maintenant, les fils de commande. Relie **D8** du Mega à **IN1** du pilote, **D9** à **IN2**, **D10** à **IN3** et **D11** à **IN4**.

## step:add-motors

Ajoute deux **moteurs à courant continu**, un pour chaque roue. Relie le moteur gauche à **OUT1** et **OUT2** du pilote, et le moteur droit à **OUT3** et **OUT4**.

## step:usb-link

Pour finir, relie le cerveau au muscle. Un fil entre la broche **USB** du Pi et la broche **USB** du Mega fait un lien USB : il transporte les commandes, et il alimente aussi le Mega. Ici, les deux fils se rejoignent dans une colonne de la plaque d’essai.

## step:run-it

Appuie sur **Lancer**. Le Pi démarre, puis envoie F : les deux moteurs tournent. Deux secondes plus tard, il envoie S, et ils s’arrêtent. Ouvre le **Moniteur série** du Mega pour voir arriver chaque commande.

## tip:run-it

Appuie sur **Lancer**, attends que le Pi démarre, et regarde les moteurs.

## hint:driver-not-powered

Relie le **+** de la pile au **12V** du pilote, et le **−** de la pile au **GND** du pilote.

## hint:no-common-ground

Relie le **GND** du pilote à une broche **GND** de la carte type Mega, pour que les deux soient d’accord sur 0 V.

## hint:control-not-wired

Relie **D8**, **D9**, **D10** et **D11** du Mega à **IN1**, **IN2**, **IN3** et **IN4** du pilote, dans cet ordre.

## hint:motors-not-wired

Chaque moteur se relie à deux sorties : le gauche à **OUT1** et **OUT2**, le droit à **OUT3** et **OUT4**. Le **+** du moteur va à la première sortie de chaque paire.

## hint:boards-not-linked

Relie la broche **USB** du Pi et la broche **USB** du Mega, par la même colonne de la plaque d’essai ou avec un seul fil.

## hint:no-commands

Aucune commande n’est encore arrivée au Mega. Laisse tourner : le Pi met un moment à démarrer. Vérifie que le lien USB relie les deux broches **USB**.

## hint:motors-still

La commande est arrivée, mais les moteurs n’ont pas tourné. Vérifie que la pile arrive bien au pilote, et que les fils de commande vont à IN1 jusqu’à IN4.

## deeper:why-two

Un ordinateur comme le Pi est doué pour décider : il peut lancer de gros programmes, voir avec une caméra ou parler à Internet. Mais il peut s’arrêter un moment pour faire d’autres tâches. Une carte à microcontrôleur fait une petite tâche, toujours à l’heure. Alors le Pi décide, et le Mega fait tourner les moteurs.

## deeper:h-bridge

Chaque moitié du pilote est un pont en H : quatre interrupteurs autour d’un moteur. IN1 haut et IN2 bas le font tourner dans un sens. Inverse-les et il tourne dans l’autre sens. Les deux bas, et il s’arrête.
