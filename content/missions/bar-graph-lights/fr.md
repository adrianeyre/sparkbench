## title

Allume un bargraphe

## summary

Un bargraphe à LED, c’est dix LED dans un seul boîtier. Allumes-en quelques-unes pour faire un indicateur de niveau.

## complete

Quatre des dix segments brillent comme un indicateur à 40 %. Chaque segment est sa propre LED avec sa propre résistance. Un microcontrôleur ou une chaîne de comparateurs peut en allumer plus ou moins quand un signal monte.

## step:add-bar

Ajoute le **bargraphe à LED** en travers du milieu de la plaque. Relie les dix pattes du côté **−** (broches 11 à 20) au fil noir. Ce sont les cathodes. Rien ne s’allume encore.

## step:light-two

Ajoute deux **résistances** du fil rouge aux pattes des segments **1** et **2** (broches 1 et 2). Appuie sur **Lancer**. Deux segments s’allument.

## step:light-four

Ajoute deux autres **résistances** pour les segments **3** et **4**. Appuie sur **Lancer**. Quatre segments s’allument, comme un indicateur à 40 %.

## hint:needs-bar

Fais glisser le bargraphe à LED du tiroir **Composants** sur la plaque.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:cathode-not-to-minus

Relie les pattes de cathode du côté − (broches 11 à 20) au fil noir.

## hint:needs-resistors

Il te faut deux résistances. Fais-les glisser du tiroir **Composants**.

## hint:one-not-joined

Une résistance doit partager une colonne avec la patte du segment 1.

## hint:two-not-joined

Une résistance doit partager une colonne avec la patte du segment 2.

## hint:segment-current

Les segments ne reçoivent pas encore un courant sûr.

## hint:dark

Aucun courant ne circule. Chaque résistance relie-t-elle + à une patte de segment ?

## hint:needs-four

Il te faut quatre résistances au total.

## hint:three-not-joined

Une résistance doit partager une colonne avec la patte du segment 3.

## hint:four-not-joined

Une résistance doit partager une colonne avec la patte du segment 4.

## hint:more-current

Les nouveaux segments ne reçoivent pas un courant sûr.

## hint:more-dark

Un nouveau segment est éteint. Chaque résistance relie-t-elle + à sa patte ?

## deeper:ten-leds

Le segment n a son anode sur la broche n et sa cathode sur la broche 21 − n, donc les broches font un anneau. Chaque segment est une LED séparée, donc chacun a besoin de sa propre résistance. 5 V moins environ 2 V laisse 3 V, et 3 V ÷ 220 Ω fait environ 14 mA par segment.
