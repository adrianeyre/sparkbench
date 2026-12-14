## title

Choisis un disque piézo

## summary

Un disque piézo n’a besoin presque d’aucun courant. Un timer 555 peut piloter un tweeter piézo ou un grand disque piézo sans aucun transistor.

## complete

Les deux disques sonnent grâce à la sortie du timer. Un disque piézo est un cristal qui se plie quand la tension change, donc il ne prend presque pas de courant. Le grand disque a plus de cristal et donne une note plus grave et plus forte que le tweeter.

## step:add-piezo

Le timer 555 est prêt. Ajoute un **disque piézo** de la sortie du timer (broche 3) au rail −. Un **tweeter piézo** est un bon début. Appuie sur **Lancer**.

## step:add-second

Ajoute un **grand disque piézo** à côté du premier, avec ses pattes dans les deux mêmes colonnes. Les deux disques se partagent le signal du timer. Appuie sur **Lancer**.

## hint:needs-piezo

Fais glisser un **disque piézo**, comme un tweeter piézo, du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:piezo-not-on-output

La patte + du disque doit partager une colonne avec la broche 3 du timer.

## hint:piezo-not-to-minus

La patte − du disque doit aller au rail −.

## hint:keep-running

Laisse le Circuit tourner encore un peu.

## hint:no-sound

Le disque ne reçoit jamais une tension haute. Vérifie qu’il est sur la broche 3.

## hint:stuck-on

La tension du disque ne descend jamais. Vérifie le condensateur du timer.

## hint:needs-second

Fais glisser un deuxième **disque piézo** du tiroir **Composants**.

## hint:discs-not-parallel

Les deux disques doivent partager les deux mêmes colonnes.

## hint:second-not-to-minus

La patte − du deuxième disque doit aussi atteindre le rail −.

## deeper:a-tiny-capacitor

Un disque piézo se comporte comme un petit condensateur qui se plie aussi. Le grand disque a environ 60 nF et le tweeter moins. Le 555 charge et vide cette capacité, donc seul un minuscule courant circule. C’est pourquoi aucun transistor n’est nécessaire.
