<!-- Challenge 6. Words only: the circuit and check are in maze-escape.json. -->

## title

Sortir du labyrinthe

## summary

Le robot s’arrête au premier mur d’un labyrinthe. Change son programme pour qu’il trouve le chemin jusqu’à la sortie.

## goal

Amène le robot à la zone de but au bout du chemin du milieu, sans toucher de mur.

## hint:still-in-maze

Chaque fois qu’un mur est proche, le robot doit faire un quart de tour à droite sur place, puis repartir. Un quart de tour prend environ 0.3 s.

## hint:bumped

Le robot a touché un mur. Arrête-toi avant de tourner, et fais chaque virage aussi proche que possible d’un quart de tour.
