## title

Écouter avec un casque

## summary

Les écouteurs et les casques sont si sensibles qu’un signal faible suffit. Une résistance protège le 555.

## complete

Tu peux entendre la note dans ton casque. La résistance de 1 kΩ garde le courant faible, environ 5 mA, ce qui suffit largement pour une bobine de casque de 16 Ω. Un buzzer resterait muet avec si peu. Une bobine aussi légère fait du son même avec une petite poussée.

## step:add-resistor

Le timer 555 est prêt et fait une note. Ajoute une **résistance** de la sortie du timer (broche 3) à une colonne libre. Sa valeur de 1 kΩ convient parfaitement.

## step:add-phones

Ajoute un **casque** de la patte libre de la résistance au rail −. Un **écouteur** convient aussi. La patte + va à la résistance. Appuie sur **Lancer**.

## hint:needs-resistor

Fais glisser une **résistance** du tiroir **Composants**. Sa valeur est 1 kΩ.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:resistor-not-on-output

Une patte de la résistance doit partager une colonne avec la sortie du timer, la broche 3.

## hint:needs-phones

Fais glisser un **casque** ou un **écouteur** du tiroir **Composants**.

## hint:phones-not-in-chain

La chaîne doit aller ainsi : broche 3, la résistance, la patte + du casque, la patte − du casque, le rail −.

## hint:keep-running

Laisse le circuit fonctionner un peu plus longtemps.

## hint:no-sound

Presque aucun courant ne passe. Vérifie les pattes du casque et la résistance.

## hint:stuck-on

Le courant passe tout le temps. Vérifie que le timer a son condensateur.

## deeper:sensitive-coil

Un casque fait 16 Ω et un écouteur environ 32 Ω. Avec la résistance de 1 kΩ, le courant est

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

La tension aux bornes du casque n’est que d’environ 70 mV. Une bobine aussi légère déplace un tout petit cône, et c’est tout ce dont ton oreille a besoin.
