## title

Taper sur un clavier

## summary

Un clavier 4×4 compte seize touches dans une grille. Une carte balaie les lignes et les colonnes pour trouver la touche sur laquelle tu as appuyé.

## complete

La carte a vu ta touche et a affiché son inscription. Un clavier 4×4 a 8 fils, pas 16. Chaque touche relie un fil de ligne à un fil de colonne. La carte met les colonnes à l’état bas une par une et cherche la ligne qui passe à l’état bas avec elle.

## step:start-board

Une carte **microcontrôleur**, un **clavier 4×4** et une LED verte sont câblés. Appuie sur **Lancer** et ouvre le **Moniteur série**. La carte dit « Press a key. »

## step:press-key

Sélectionne le **clavier** et appuie sur la touche **5**. La carte affiche « Key: 5 ».

## tip:start-board

Appuie sur **Lancer** et ouvre le **Moniteur série**.

## tip:press-key

Sélectionne le clavier et appuie sur la touche 5.

## hint:needs-keypad

Le clavier manque. Fais glisser un **clavier 4×4** du tiroir **Composants** sur l’établi et relie-le à la carte.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:program-silent

Appuie sur **Lancer** et attends un instant que la carte démarre son Programme.

## hint:key-not-seen

La carte n’a pas vu la touche. Appuie sur **Lancer**, puis sélectionne le clavier et appuie sur la touche **5**. Vérifie les huit fils.

## deeper:scanning

Seize touches sur seize broches useraient une petite carte. Une grille n’a besoin que des lignes plus les colonnes : 4 + 4 = 8 broches. La bibliothèque Keypad met une colonne à l’état bas à la fois. Si une ligne lit aussi bas, la touche à leur croisement est enfoncée. Un clavier 3×4, comme celui d’un téléphone, utilise la même astuce avec 7 fils.
