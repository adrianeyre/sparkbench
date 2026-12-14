## title

N’importe quel gros condensateur convient

## summary

Remplis un gros condensateur avec un bouton, puis relâche. Il garde une LED allumée un moment.

## complete

La LED est restée allumée après que tu as relâché. Tout condensateur polarisé peut garder la charge ainsi : un ordinaire, un électrolytique de 63 V ou de 6,3 V, un à faible ESR, un au tantale ou même un supercondensateur. Vérifie d’abord la tension nominale. Un modèle de 6,3 V serait abîmé par 9 V, donc ce circuit fonctionne sur 5 V.

## step:add-capacitor

Ajoute n’importe quel **condensateur polarisé** là où les deux résistances se rejoignent. Un **condensateur électrolytique (63 V)** est un bon début. Un **condensateur**, un **condensateur électrolytique (6,3 V)**, un **condensateur à faible ESR**, un **condensateur au tantale** ou un **supercondensateur** convient aussi. Sa patte + va près des résistances. Sa patte − (la bande) va vers −. Règle sa **Capacité** sur 1000 µF.

## step:add-led

Ajoute la **LED** après la deuxième résistance, avec la patte longue près de la résistance et la patte courte vers −. Appuie sur **Lancer**. Sélectionne le bouton et maintiens **Maintenir appuyé** quelques secondes. Puis relâche. La LED reste allumée et s’éteint doucement.

## hint:needs-capacitor

Fais glisser un condensateur polarisé du tiroir **Composants** sur la carte. N’importe quel type convient.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:capacitor-plus

La patte + du condensateur (la longue) doit partager une colonne avec l’extrémité de la première résistance.

## hint:capacitor-minus

La patte − du condensateur (près de la bande) doit rejoindre le rail −.

## hint:led-not-in-place

La LED va de la deuxième résistance à − : patte longue près de la résistance.

## hint:led-dark

La LED est éteinte. Maintiens le bouton plus longtemps pour remplir le condensateur, puis relâche. La **Capacité** est-elle à 1000 µF ?

## deeper:ratings

Chaque condensateur a une tension nominale. Si tu la dépasses, le condensateur lâche. Un électrolytique de 6,3 V va bien sur 5 V, mais pas sur 9 V. Un de 63 V est sûr sur les deux, mais il est plus gros. Les condensateurs polarisés ont aussi une patte +, qui doit être tournée vers la tension la plus haute.
