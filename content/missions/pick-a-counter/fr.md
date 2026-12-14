## title

Choisis un compteur binaire

## summary

Un compteur binaire compte les battements d’une horloge et affiche le compte sur quatre LED.

## complete

Le compteur a ajouté un à chaque battement. Les quatre LED montrent le compte en binaire, 1, 2, 4 et 8. Le 74HC393, le 74HCT393 et le 74LS393 comptent tous de la même façon.

## step:add-chip

Un timer 555 fait une horloge lente, environ deux battements par seconde. Ajoute une puce **compteur binaire** au-dessus de l’espace central, à côté. N’importe lequel convient : un 74HC393, un 74HCT393 ou un 74LS393.

## step:add-leds

Ajoute les quatre **LED**, chacune avec sa **résistance** de 330 Ω, des quatre sorties du compteur au côté −. Appuie sur **Lancer**. La LED verte, le bit le plus bas, clignote à chaque battement. Les autres clignotent plus lentement.

## hint:needs-chip

Fais glisser la puce compteur du tiroir **Composants** vers l’espace central.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-leds

Fais glisser quatre LED du tiroir **Composants**.

## hint:keep-running

Laisse-le fonctionner quelques secondes pour voir les LED clignoter.

## hint:never-on

Une LED ne s’est pas encore allumée. Vérifie dans quel sens est placée chaque LED.

## hint:never-off

Une LED reste allumée. Vérifie que chacune est reliée à sa propre sortie du compteur.

## deeper:binary

Chaque sortie bascule à la moitié de la vitesse de la précédente. Lis les LED comme 1, 2, 4 et 8 et le motif compte de 0 à 15, puis recommence.
