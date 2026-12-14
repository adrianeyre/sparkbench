## title

Protéger un radiateur avec un disjoncteur

## summary

Place un disjoncteur dans le fil de phase d’un radiateur, avec un calibre adapté.

## complete

Le disjoncteur porte les 8,7 A du radiateur. Son calibre est supérieur, donc il reste enclenché. Si le courant dépassait largement son calibre, il déclencherait. Ne travaille jamais sur le vrai secteur: ceci est une simulation.

## step:wire-the-mcb

Ajoute un **disjoncteur**. Relie le L de l’alimentation à sa borne **in**, et sa borne **out** au L du radiateur.

## step:pick-a-rating

Sélectionne le disjoncteur et vérifie que son calibre est d’au moins 10 A. Le radiateur consomme environ 8,7 A. Appuie sur **Lancer**.

## tip:wire-the-mcb

Le disjoncteur se place dans le fil de phase, avant le radiateur.

## tip:pick-a-rating

Change le réglage du calibre du disjoncteur si besoin, puis appuie sur Lancer.

## hint:mcb-in

Relie le L de l’alimentation à la borne in du disjoncteur.

## hint:mcb-out

Relie la borne out du disjoncteur au L du radiateur.

## hint:rating-low

Le calibre est trop petit pour le radiateur. Règle le disjoncteur sur 10 A ou plus.

## hint:heater-cold

Le radiateur ne consomme pas son courant. Le circuit est-il en marche?

## deeper:mcb-curve

Un disjoncteur ne déclenche pas à l’instant où il dépasse son calibre. Un peu au-dessus, il met de nombreuses secondes à chauffer et à déclencher. Un gros court-circuit le fait déclencher tout de suite. Cela permet à un radiateur de s’allumer sans souci, mais empêche quand même un fil de chauffer.
