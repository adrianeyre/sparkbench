## title

Choisir un inverseur à trigger de Schmitt

## summary

N’importe quel inverseur à trigger de Schmitt, une résistance et un condensateur font un clignotant régulier.

## complete

L’inverseur à trigger de Schmitt fait une horloge. Le condensateur se charge à travers la résistance jusqu’à ce que la porte bascule, puis se décharge à travers elle jusqu’à ce que la porte rebascule. Le 74HCT14, le 74LS14 et le CD40106 font tous cela.

## step:add-chip

Une **LED** jaune est prête sur la sortie de la porte. Ajoute une puce **inverseur à trigger de Schmitt** à cheval sur l’espace central, près de la LED. N’importe laquelle convient : un 74HCT14, un 74LS14 ou un CD40106.

## step:add-timing

Ajoute une **résistance** de 47 kΩ de la sortie de la porte vers son entrée. Puis ajoute un **condensateur** de 10 µF de l’entrée vers le côté −, avec sa patte + sur l’entrée. Appuie sur **Lancer** et regarde la LED clignoter.

## hint:needs-gate

Fais glisser la puce inverseur à trigger de Schmitt depuis le tiroir **Composants** vers l’espace central.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-resistor

Fais glisser une résistance depuis le tiroir **Composants**.

## hint:needs-capacitor

Fais glisser un condensateur depuis le tiroir **Composants**.

## hint:cap-not-on-input

La patte + du condensateur doit rejoindre l’entrée de la porte (broche 1).

## hint:cap-minus

La patte − du condensateur doit rejoindre le côté −.

## hint:keep-running

Laisse tourner quelques secondes pour le voir clignoter.

## hint:never-on

La LED ne s’est pas encore allumée. Vérifie dans quel sens elle est placée et que la puce est alimentée.

## hint:never-off

La LED reste allumée. Le condensateur est-il réglé sur 10 µF et la résistance sur 47 kΩ, et la résistance relie-t-elle la sortie à l’entrée ?

## deeper:hysteresis

Chaque porte à trigger de Schmitt a deux seuils de basculement, avec un écart entre eux. Cet écart empêche la sortie de trembler. C’est ce qui permet à une porte, une résistance et un condensateur de faire un battement net. Des valeurs plus grandes donnent un clignotement plus lent.
