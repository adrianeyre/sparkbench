## title

Redresser et lisser

## summary

Un générateur de fonctions oscille dans les deux sens. Un pont redresseur et un condensateur en font une tension régulière.

## complete

Le pont a fait circuler l'oscillation du générateur dans un seul sens, et le condensateur a comblé les creux entre les bosses. Il ne reste qu'une petite ondulation, donc la LED brille de façon régulière.

## step:add-bridge

L'alimentation est un **générateur de fonctions**. Sa tension oscille entre + et − 50 fois par seconde. Ajoute un **pont redresseur**. Ses deux pattes **~** vont aux fils rouge et noir. Sa patte **+** va à la résistance.

## step:add-led

Ajoute la **LED** de la résistance à la patte **−** du pont, patte longue côté résistance. Appuie sur **Lancer**. Elle s'allume, mais elle scintille un peu, 100 fois par seconde.

## step:add-capacitor

Ajoute un **condensateur électrolytique** entre les pattes **+** et **−** du pont. Sa patte longue, marquée **+**, va à la patte **+** du pont. Règle sa **Capacité** sur 470 µF. Appuie sur **Lancer**. La tension reste maintenant haute entre les bosses.

## hint:needs-generator

L'alimentation doit être un générateur de fonctions. Laisse-le tel quel.

## hint:needs-bridge

Fais glisser un pont redresseur du tiroir **Composants** sur la plaque.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:ac-not-joined

Les deux pattes marquées ~ reçoivent la tension oscillante : une au fil rouge, une au fil noir.

## hint:dc-not-to-resistor

La patte + du pont doit partager une colonne avec la résistance.

## hint:led-not-in-place

La LED va de la résistance à la patte − du pont : patte longue côté résistance.

## hint:keep-running

Laisse **Lancer** tourner un moment.

## hint:led-dark

La LED reste éteinte. Est-elle dans le bon sens ?

## hint:needs-capacitor

Fais glisser un condensateur électrolytique du tiroir **Composants** sur la plaque.

## hint:capacitor-not-in-place

Le condensateur se place entre les pattes + et − du pont, sa patte + près de la patte + du pont.

## hint:not-smooth

La tension descend encore bas entre les bosses. Le condensateur est-il en place ?

## deeper:ripple

Sans le condensateur, la sortie du pont tombe à zéro 100 fois par seconde. Le condensateur stocke de la charge à chaque crête et la rend dans les creux. Un condensateur plus gros donne une ondulation plus petite. Un pont perd environ 1,4 V, car deux diodes conduisent à chaque fois.
