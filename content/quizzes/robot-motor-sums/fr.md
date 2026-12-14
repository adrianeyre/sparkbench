## title

Calculs sur les moteurs du robot

## summary

Un bloc de quatre piles AA alimente les moteurs de roues d'un robot. Calcule ce que reçoivent les moteurs et sa LED d'état.

## question:motor-voltage

Un bloc de quatre piles de 1,5 V alimente les deux moteurs de roues par un interrupteur, côte à côte (en parallèle). Quelle tension arrive à la borne L+ du moteur gauche ?

## explain:motor-voltage

Quatre piles en série donnent 4 × 1,5 V = 6 V. Côte à côte, chaque moteur reçoit les 6 V entiers, moins un peu perdu dans le bloc.

## question:motors-in-series

Maintenant les deux moteurs sont en série sur le bloc de 6 V : L− est relié à R+. Quelle tension y a-t-il au point entre eux ?

## explain:motors-in-series

Deux moteurs identiques en série se partagent la tension à parts égales, comme deux résistances égales. Chacun prend 3 V, donc le point entre eux est à 3 V.

## question:red-status-led

Une LED d'état rouge (environ 2 V) et une résistance de 470 Ω sont placées sur l'alimentation de 6 V. Quel courant la LED prend-elle ?

## explain:red-status-led

La résistance prend 6 V − 2 V = 4 V. Ensuite 4 V ÷ 470 Ω ≈ 8,5 mA.

## question:green-status-led

Remplace-la par une LED d'état verte (environ 2,1 V) et une résistance de 330 Ω. Quel courant prend-elle maintenant ?

## explain:green-status-led

La résistance prend 6 V − 2,1 V = 3,9 V. Ensuite 3,9 V ÷ 330 Ω ≈ 12 mA.
