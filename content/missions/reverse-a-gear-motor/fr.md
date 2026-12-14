## title

Inverse un motoréducteur

## summary

Une puce en pont en H, comme le SN754410 ou le L293D, permet à un moteur de tourner dans les deux sens. Deux interrupteurs choisissent avant ou arrière.

## complete

La puce échange pour toi les deux connexions du moteur. Un interrupteur envoie le courant dans le moteur dans un sens, et l’autre l’envoie dans l’autre sens. Une puce en pont en H comme le SN754410 ou le L293D, c’est ainsi que la plupart des voitures jouets et des robots font marche arrière.

## step:add-driver

Ajoute une **puce pilote en pont en H**. Un **SN754410** est un bon début ; un **L293D** est identique à l’intérieur. Place-la en travers de l’espace central. Ses broches 1, 8 et 16 vont près du fil rouge et sa broche 4 près du fil noir. Les broches 2 et 7 vont aux deux interrupteurs.

## step:add-motor

Ajoute un **motoréducteur** entre les broches 3 et 6 de la puce. Appuie sur **Lancer**, sélectionne l’interrupteur de gauche et coche **Allumé** : le moteur tourne en avant.

## step:go-backwards

Éteins l’interrupteur de gauche. Sélectionne l’interrupteur de droite et coche **Allumé**. Le courant dans le moteur circule dans l’autre sens, donc il tourne en arrière.

## tip:go-backwards

Éteins l’interrupteur de gauche, puis sélectionne l’interrupteur de droite et coche **Allumé**.

## hint:needs-driver

Fais glisser un **SN754410** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:enable-not-high

La broche 1 (la broche d’activation) doit partager une colonne avec le fil rouge.

## hint:power-not-high

La broche 16 doit partager une colonne avec le fil rouge.

## hint:ground-not-low

La broche 4 doit partager une colonne avec le fil noir.

## hint:input-not-on-button

La broche 2 doit partager une colonne avec l’interrupteur de gauche.

## hint:needs-motor

Fais glisser un **motoréducteur** du tiroir **Composants**.

## hint:motor-not-on-out1

La patte + du moteur doit partager une colonne avec la broche 3 de la puce.

## hint:motor-not-on-out2

La patte − du moteur doit partager une colonne avec la broche 6 de la puce.

## hint:forward-current

Le moteur ne reçoit pas encore le bon courant.

## hint:motor-still

Le moteur ne tourne pas. Sélectionne l’interrupteur de gauche et coche **Allumé**.

## hint:backward-volts

Le moteur ne tourne pas encore en arrière.

## hint:wrong-way

Le moteur tourne toujours en avant. Éteins celui de gauche et allume celui de droite.

## deeper:the-h

La puce a quatre interrupteurs autour du moteur, dessinés comme la lettre H. Ferme celui en haut à gauche et celui en bas à droite, et le courant passe dans un sens dans le moteur. Ferme l’autre paire et il passe dans l’autre sens.

## deeper:two-chips

Le L293D et le SN754410 ont les mêmes broches. Le SN754410 supporte un peu plus de courant et perd un peu moins de tension. Tu peux donc remplacer l’un par l’autre.
