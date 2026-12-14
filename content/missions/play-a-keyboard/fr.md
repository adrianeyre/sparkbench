## title

Joue d’un clavier

## summary

Un module clavier a huit touches. Relie un bouton de + à une broche de touche, et cette touche joue sa note.

## complete

Appuyer sur un bouton relie la broche de sa touche à +, et le module joue cette note. K1 joue C et K3 joue E. Une résistance faible à l’intérieur de chaque touche la maintient à 0 V jusqu’à ce que tu appuies. Câble les huit touches et tu as un petit piano.

## step:add-keyboard

Ajoute un **module clavier**. Sa patte VCC va au fil rouge et sa patte GND au fil noir. Ses pattes de touches peuvent aller chacune dans leur propre colonne pour l’instant.

## step:add-c-key

Ajoute un **bouton-poussoir** du fil rouge à la patte **K1** du clavier. Appuie sur **Lancer**, puis sélectionne le bouton et utilise **Maintenir appuyé**. Le module joue C.

## step:add-e-key

Ajoute un deuxième **bouton-poussoir** du fil rouge à la patte **K3**. Appuie sur **Lancer** et maintiens ce bouton : le module joue E.

## hint:needs-keyboard

Fais glisser un **module clavier** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:keyboard-power

La patte VCC du module doit partager une colonne avec le fil rouge.

## hint:keyboard-ground

La patte GND du module doit partager une colonne avec le fil noir.

## hint:needs-c-button

Fais glisser un **bouton-poussoir** du tiroir **Composants**.

## hint:c-key-low

La touche K1 est toujours à l’état bas. Maintiens le bouton appuyé avec **Maintenir appuyé**, et vérifie qu’il relie + à K1.

## hint:needs-e-button

Fais glisser un deuxième **bouton-poussoir** du tiroir **Composants**.

## hint:e-key-low

La touche K3 est toujours à l’état bas. Maintiens le deuxième bouton appuyé, et vérifie qu’il relie + à K3.

## deeper:eight-keys

Les huit touches jouent C, D, E, F, G, A, B et C aigu. Sélectionne le module et change l’**Octave** pour jouer plus haut ou plus bas. Appuie sur deux touches à la fois et le module ne joue qu’une seule note, comme un synthétiseur simple.
