## title

Choisis un buzzer passif

## summary

Un buzzer passif n'a pas de mélodie à lui. Un temporisateur 555 lui donne un signal, et il joue à cette hauteur.

## complete

Ton buzzer joue une note. Le 555 bascule sa sortie des centaines de fois par seconde. Un buzzer passif suit ce signal, donc la note est celle que fixe le temporisateur. Un buzzer magnétique et un mini buzzer piézo fonctionnent de la même façon, avec un son et un courant différents.

## step:add-capacitor

Le temporisateur 555 et ses deux résistances sont prêts. Ajoute un **condensateur céramique** des broches 2 et 6 du temporisateur vers le rail −. Ses 100 nF conviennent parfaitement.

## step:add-buzzer

Ajoute un **buzzer passif** de la sortie du temporisateur (broche 3) vers le rail −. Un **buzzer magnétique** ou un **mini buzzer piézo** convient aussi. Appuie sur **Lancer**.

## hint:needs-capacitor

Fais glisser un **condensateur céramique** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:capacitor-not-on-timer

Une patte du condensateur doit partager une colonne avec le Fil des broches 2 et 6. L'autre patte va au rail −.

## hint:needs-buzzer

Fais glisser un **buzzer passif** du tiroir **Composants**.

## hint:buzzer-not-on-output

La patte + du buzzer doit partager une colonne avec la broche 3 du temporisateur.

## hint:buzzer-not-to-minus

La patte − du buzzer doit aller au rail −.

## hint:keep-running

Laisse le circuit tourner encore un peu.

## hint:no-sound

Le buzzer ne reçoit jamais de tension haute. Vérifie le condensateur, et que le buzzer est sur la broche 3.

## hint:stuck-on

La tension du buzzer ne baisse jamais. Le temporisateur ne bascule pas. Vérifie le condensateur.

## deeper:passive-or-active

Un buzzer passif n'est qu'une bobine ou un cristal qui bouge quand la tension change. La hauteur du son vient du signal, donc un seul buzzer peut jouer beaucoup de notes. Un buzzer actif a son propre oscillateur et joue toujours la même note. Un passif coûte moins cher à fabriquer, et il lui faut une source de signal comme un 555 ou la fonction tone() d'une carte.
