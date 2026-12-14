## title

Combler le trou

## summary

Un pont zéro ohm est une résistance sans résistance. C'est un strap bien rangé.

## complete

Le pont a relié la résistance à la LED, et presque aucune tension n'a été perdue à ses bornes. Un pont zéro ohm est un strap qui ressemble à une résistance. Les bricoleurs en utilisent un pour passer par-dessus une autre piste, ou pour faire une connexion qu'ils pourront couper plus tard.

## step:add-resistor

Ajoute une **résistance** du fil rouge à une colonne vide. Sélectionne-la et règle sa **Résistance** sur 470 Ω.

## step:add-link

La LED est sur la plaque, mais il y a un trou entre elle et la résistance. Ajoute un **pont zéro ohm** au-dessus du trou. Une patte va dans la colonne libre de la résistance. L'autre va dans la colonne de la patte longue de la LED. Appuie sur **Lancer**. La LED s'allume.

## hint:needs-resistor

Fais glisser une résistance du tiroir **Composants** sur la plaque.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:resistor-not-fed

Une extrémité de la résistance doit partager une colonne avec le fil rouge.

## hint:needs-link

Fais glisser un **pont zéro ohm** du tiroir **Composants** sur la plaque.

## hint:link-not-in-place

Le pont doit relier la colonne libre de la résistance à la colonne de la patte longue de la LED.

## hint:led-current

Le courant de la LED n'est pas encore bon.

## hint:led-dark

La LED est éteinte. Le pont touche-t-il à la fois la résistance et la LED ?

## hint:link-drop

Le pont ne devrait presque pas consommer de tension. Y a-t-il autre chose sur le chemin ?

## deeper:zero-ohm

Un pont zéro ohm n'est pas tout à fait zéro. Il a environ 0,01 Ω. À 15 mA, cela fait 0,15 mV, trop peu pour compter. Il peut porter environ 2 A avant de lâcher.
