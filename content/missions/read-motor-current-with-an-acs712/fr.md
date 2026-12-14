## title

Lire le courant d’un moteur avec un ACS712

## summary

Un ACS712 laisse passer le courant d’une charge et donne une tension qui le suit. Une carte lit cette tension et calcule le courant.

## complete

Ton ampèremètre fonctionne. Tout le courant du moteur passe par l’ACS712. Sa broche OUT repose à la moitié de l’alimentation, 2,5 V, et bouge de 185 mV par ampère. La carte lit OUT sur sa broche A0 et calcule les milliampères.

## step:add-motor

Le **capteur de courant ACS712** est déjà sur l’Établi, relié à la carte. Son IP+ est sur le fil rouge et son IP− attend une charge. Ajoute un **moteur à courant continu**. Sa patte + va dans la colonne où finit le Fil IP− de l’ACS712. Sa patte − va près du fil noir.

## step:run-motor

Appuie sur **Lancer** et ouvre le **Moniteur série**. Le moteur démarre et la carte affiche son courant en milliampères.

## tip:run-motor

Appuie sur **Lancer** et ouvre le **Moniteur série**.

## hint:needs-motor

Fais glisser un **moteur à courant continu** depuis le tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:motor-not-on-ipm

La patte + du moteur doit partager une colonne avec le bout du Fil IP− de l’ACS712.

## hint:motor-not-to-minus

La patte − du moteur doit partager une colonne avec le fil noir.

## hint:out-not-on-a0

Le Fil OUT de l’ACS712 doit atteindre la broche **A0** de la carte. Il est déjà branché : ne le déplace pas.

## hint:no-reading

La carte n’a affiché aucune mesure. Appuie sur **Lancer** et vérifie que le moteur est en place.

## hint:motor-turns

Le courant du moteur n’est pas encore bon.

## hint:motor-not-fed

Aucun courant n’arrive au moteur. Vérifie que ses deux pattes sont dans les bonnes colonnes.

## deeper:half-supply

Le capteur peut mesurer le courant dans les deux sens, donc le courant nul se trouve au milieu de sa plage : 2,5 V. Un modèle 5 A bouge de 185 mV par ampère, d’environ 1,6 V à −5 A jusqu’à 3,4 V à +5 A. Une carte avec un convertisseur 10 bits voit des pas d’environ 26 mA.
