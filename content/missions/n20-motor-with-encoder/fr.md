## title

Compter les tours d'un moteur

## summary

Un TB6612FNG fait tourner un petit motoréducteur N20. Son encodeur envoie des impulsions, donc la carte peut compter les tours et connaître la vitesse.

## complete

Le N20 tourne et la carte compte les impulsions de son encodeur. Trois impulsions font un tour du moteur, et 300 font un tour de l'arbre, à cause du réducteur de 100 pour 1. La carte transforme le compte en tr/min. Compter les tours, c'est ainsi qu'un robot sait quelle distance il a parcourue.

## step:add-driver

Ajoute un **pilote TB6612FNG**. Ses broches AIN1, AIN2, PWMA et STBY vont aux broches 7, 8, 5 et 9 de la carte. Sa broche VM va près du fil rouge, son VCC au 5V de la carte et ses broches GND près du fil noir.

## step:add-motor

Ajoute un **motoréducteur N20 avec encodeur**. Ses deux broches de moteur vont à AO1 et AO2 du pilote. Sa broche d'encodeur C1 va à la broche 2 de la carte. Son GND va près du fil noir et l'alimentation de l'encodeur au 5V de la carte. Appuie sur **Lancer** : le moteur tourne et le Moniteur série affiche sa vitesse en tr/min.

## hint:needs-driver

Fais glisser un **pilote TB6612FNG** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:ain1-not-on-pin

L'AIN1 du pilote doit partager une colonne avec la broche 7 de la carte.

## hint:pwma-not-on-pin

Le PWMA du pilote doit partager une colonne avec la broche 5 de la carte.

## hint:stby-not-on-pin

Le STBY du pilote doit partager une colonne avec la broche 9 de la carte.

## hint:vm-not-to-plus

Le VM du pilote doit partager une colonne avec le fil rouge.

## hint:gnd-not-to-minus

Le GND du pilote doit partager une colonne avec le fil noir.

## hint:needs-motor

Fais glisser un **motoréducteur N20 avec encodeur** du tiroir **Composants**.

## hint:motor-not-on-ao1

Le M1 du moteur doit partager une colonne avec l'AO1 du pilote.

## hint:encoder-not-on-pin

Le C1 de l'encodeur doit partager une colonne avec la broche 2 de la carte.

## hint:motor-current

Le moteur ne reçoit pas encore le bon courant.

## hint:motor-still

Le moteur ne tourne pas. Vérifie que STBY est câblé : le pilote dort tant que STBY ne passe pas à l'état haut.

## deeper:standby-pin

Le TB6612FNG a une broche de veille. Maintenue à l'état bas, elle éteint les deux moteurs pour économiser l'énergie. Le Programme monte STBY pour réveiller le pilote, donc un fil STBY manquant arrête le moteur.

## deeper:why-an-encoder

Un moteur sans encodeur tourne, mais personne ne sait de combien il a tourné. L'encodeur fait une impulsion pour chaque fraction de tour. Compte les impulsions et tu connais les tours. Deux voies d'encodeur te disent aussi dans quel sens il a tourné.
