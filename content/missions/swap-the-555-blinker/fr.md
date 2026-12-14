## title

Remplace le clignotant 555

## summary

Quatre puces 555 différentes font le même travail. Utilise n'importe laquelle pour faire clignoter une LED.

## complete

Ta LED clignote. Le temporisateur remplit le condensateur à travers les deux résistances, puis le vide à travers une seule, et la sortie bascule à chaque fois. Un 555, un ICM7555, un TLC555 ou un LMC555 feraient tous ce travail. Les CMOS demandent bien moins de courant.

## step:add-timer

Deux résistances et un condensateur sont prêts pour le temporisateur. Ajoute un **temporisateur 555**. Un **555** classique est un bon début. Un **ICM7555**, **TLC555** ou **LMC555** convient aussi. La broche 1 va au fil noir. Les broches 4 et 8 vont au fil rouge. Les broches 2 et 6 vont près de la patte + du condensateur.

## step:add-led

Ajoute une **LED** de la résistance de 470 Ω à la sortie du temporisateur (broche 3) vers le fil noir. Sa patte longue est tournée vers la résistance. Appuie sur **Lancer** et regarde-la clignoter quelques secondes.

## hint:needs-timer

Fais glisser un temporisateur 555 du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:no-power

La broche 8 doit partager une colonne avec le fil rouge.

## hint:no-ground

La broche 1 doit partager une colonne avec le fil noir.

## hint:threshold-not-on-capacitor

La broche 6 (seuil) doit partager une colonne avec la patte + du condensateur.

## hint:trigger-not-on-threshold

La broche 2 (déclenchement) doit être reliée à la broche 6 (seuil) par un Fil.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:led-not-on-output

La LED doit former une chaîne avec la résistance de 470 Ω, de la sortie du temporisateur (broche 3) au fil noir. Sa patte longue va près de la résistance.

## hint:keep-running

Laisse tourner quelques secondes pour la voir clignoter.

## hint:never-on

La LED ne s'est pas allumée. Vérifie que sa patte longue est près de la résistance.

## hint:never-off

La LED reste allumée. Vérifie le condensateur et que les broches 2 et 6 sont reliées.

## deeper:cmos-timers

Le 555 classique est une puce bipolaire. L'ICM7555, le TLC555 et le LMC555 sont des CMOS. Ils fixent les mêmes durées, avec les mêmes calculs :

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Ici, cela donne 1,44 ÷ (21 000 × 0,00001), environ 6,9 clignotements par seconde. Les puces CMOS consomment de minuscules courants, donc elles peuvent utiliser d'énormes résistances et de petits condensateurs pour les durées lentes. Leurs sorties montent aussi jusqu'à la tension d'alimentation.
