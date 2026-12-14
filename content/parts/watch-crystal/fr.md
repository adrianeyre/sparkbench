<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **quartz de montre** est un minuscule quartz dans un fin tube métallique. Il vibre 32 768 fois par seconde. Ce nombre, c'est 2 multiplié par lui-même 15 fois, donc un compteur qui le divise par deux 15 fois bat exactement une fois par seconde.

C'est pour cela que les horloges et les montres l'utilisent. Il est trop lent pour l'oscillateur à quartz principal d'un microcontrôleur, qui a besoin de 0,4 MHz ou plus.

Avec une porte NON, une résistance de contre-réaction et deux petits condensateurs, il forme un **oscillateur Pierce** : la sortie de la porte devient un signal carré à la fréquence du quartz.
