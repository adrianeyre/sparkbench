## title

Choisir un haut-parleur

## summary

Un haut-parleur est une bobine de fil. Un modèle de 4 Ω, 8 Ω ou 16 Ω a besoin d’une résistance pour que le 555 puisse le piloter.

## complete

Ton haut-parleur joue une note. La résistance de 100 Ω limite le courant, donc le temporisateur peut piloter la bobine. Un haut-parleur de 4 Ω prendrait plus de courant, et un de 16 Ω moins, parce que la bobine est la seule chose qui le limite. La taille du haut-parleur change sa puissance sonore, pas la hauteur de la note.

## step:add-resistor

Le temporisateur 555 est prêt et fait une note. Ajoute une **résistance** de la sortie du temporisateur (broche 3) vers une colonne libre. Sélectionne-la et règle la **Résistance** sur 100 Ω.

## step:add-speaker

Ajoute un **haut-parleur** de la patte libre de la résistance vers le rail −. Un **haut-parleur (16 Ω)** est un bon début. Un **haut-parleur (4 Ω)**, un **mini haut-parleur** ou le haut-parleur simple conviennent aussi. Sa patte + va à la résistance. Appuie sur **Lancer**.

## hint:needs-resistor

Fais glisser une **résistance** depuis le tiroir **Composants** et règle-la sur 100 Ω.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:resistor-not-on-output

Une patte de la résistance doit partager une colonne avec la sortie du temporisateur, broche 3.

## hint:needs-speaker

Fais glisser un **haut-parleur** depuis le tiroir **Composants**.

## hint:speaker-not-in-chain

La chaîne doit être : broche 3, la résistance, la patte + du haut-parleur, la patte − du haut-parleur, le rail −.

## hint:keep-running

Laisse le circuit tourner un peu plus longtemps.

## hint:no-sound

Presque aucun courant ne passe dans le haut-parleur. Vérifie les pattes du haut-parleur et la résistance.

## hint:stuck-on

Le courant passe tout le temps. Vérifie que le temporisateur a son condensateur.

## deeper:coil-and-resistor

En courant continu, un haut-parleur n’est que sa bobine. La résistance de 100 Ω et la bobine de 16 Ω sont en série, donc quand la sortie est haute

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

Un haut-parleur de 4 Ω prendrait environ 41 mA ici. La résistance fait l’essentiel de la limitation, donc une petite bobine seule tirerait trop de courant du temporisateur.
