## title

Afficheur à anode commune

## summary

Un afficheur à anode commune partage sa patte +. Relie un segment à − par une résistance et il s’allume.

## complete

L’afficheur montre un 7. Sur un afficheur à anode commune, la patte partagée va à + et un segment s’allume quand le courant le quitte vers −. L’afficheur vert fonctionne de la même façon, mais brille en vert.

## step:add-display

Ajoute un **afficheur sept segments** au milieu de la carte. Sa patte partagée (**com**) va au fil rouge, **+**. Un afficheur **vert** à anode commune convient aussi. Rien ne s’allume encore.

## step:draw-a-one

Ajoute deux **résistances** du segment **b** et du segment **c** vers −, le fil noir. Appuie sur **Lancer**. Les deux segments de droite s’allument et montrent un 1.

## step:draw-a-seven

Ajoute encore une **résistance** du segment **a**, en haut, vers −. Appuie sur **Lancer**. Maintenant, on lit 7.

## hint:needs-display

Fais glisser un afficheur sept segments du tiroir **Composants** sur la carte.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:common-not-to-plus

Sur un afficheur à anode commune, la patte partagée doit aller au fil rouge, +. Survole les pattes pour voir leurs noms.

## hint:needs-resistors

Il te faut deux résistances. Fais-les glisser du tiroir **Composants**.

## hint:b-not-to-minus

Chaque résistance doit relier une patte de segment au fil noir, −.

## hint:b-not-joined

Une résistance doit partager une colonne avec la patte du segment b.

## hint:c-not-joined

Une résistance doit partager une colonne avec la patte du segment c.

## hint:segment-current

Les segments ne reçoivent pas encore un courant sûr.

## hint:dark

Aucun courant ne circule. La patte partagée est-elle sur +, et chaque résistance atteint-elle −?

## hint:needs-third

Il te faut trois résistances en tout. Ajoutes-en une pour le segment a.

## hint:a-not-joined

Une résistance doit partager une colonne avec la patte du segment a.

## hint:a-current

Le segment du haut ne reçoit pas un courant sûr.

## hint:a-dark

Le segment a est sombre. Vérifie que sa résistance atteint −.

## deeper:common-anode

Un afficheur à anode commune a ses sept anodes de LED reliées à une patte. Relie cette patte à + et tire la patte propre d’un segment vers − par une résistance pour l’allumer. C’est l’inverse d’un afficheur à cathode commune, où la patte partagée va à − et où chaque segment est alimenté depuis +. Les microcontrôleurs pilotent souvent les afficheurs à anode commune en tirant une broche vers le bas.
