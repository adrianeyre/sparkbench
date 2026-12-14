## title

Des servomoteurs sur une carte pilote

## summary

Un PCA9685 fabrique les impulsions de jusqu’à 16 servomoteurs avec seulement deux fils I2C. Ajoute-en un, puis un servomoteur continu.

## complete

La carte ne parle au PCA9685 que par deux fils. Le PCA9685 fabrique ensuite lui-même les impulsions du servomoteur. Un servomoteur normal va à l’angle que dit son impulsion. Un servomoteur continu utilise la même impulsion comme une vitesse: 1,5 ms l’arrête, plus long le fait tourner dans un sens, plus court dans l’autre.

## step:add-driver

Ajoute un **pilote PCA9685**. Ses broches SDA et SCL vont aux broches A4 et A5 de la carte. Son VCC va au 5V de la carte et son GND près du fil noir. Sa broche V+ va près du fil rouge: les servomoteurs prennent leur alimentation sur V+. Sa broche PWM0 va à la patte de signal du servomoteur.

## step:add-wheel

Ajoute un **servomoteur continu**. Sa patte de signal va à la broche **PWM1** du pilote. Sa patte rouge va près du fil rouge et sa patte sombre près du fil noir. Appuie sur **Lancer**: le servomoteur bouge, et la roue tourne, puis s’arrête.

## hint:needs-driver

Fais glisser un **pilote PCA9685** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:sda-not-on-pin

Le SDA du pilote doit partager une colonne avec la broche A4 de la carte.

## hint:scl-not-on-pin

Le SCL du pilote doit partager une colonne avec la broche A5 de la carte.

## hint:vplus-not-to-plus

Le V+ du pilote doit partager une colonne avec le fil rouge.

## hint:pwm0-not-on-servo

Le PWM0 du pilote doit partager une colonne avec la patte de signal du servomoteur.

## hint:needs-wheel

Fais glisser un **servomoteur continu** du tiroir **Composants**.

## hint:signal-not-on-pwm1

La patte de signal de la roue doit partager une colonne avec le PWM1 du pilote.

## hint:wheel-not-to-plus

La patte d’alimentation de la roue doit partager une colonne avec le fil rouge.

## hint:wheel-current

Le servomoteur continu ne prend pas encore le bon courant.

## hint:wheel-still

La roue ne tourne pas. Vérifie ses trois pattes: signal vers PWM1, alimentation vers le rouge, masse vers le noir.

## deeper:two-wires

I2C est une façon pour des puces de se parler par deux fils, SDA pour les données et SCL pour l’horloge. Le PCA9685 écoute à une adresse, 0x40 ici. La carte lui dit quelle largeur d’impulsion fabriquer sur chacun de ses 16 canaux. Cela libère les broches de la carte elle-même.

## deeper:continuous-servo

À l’intérieur d’un servomoteur continu, le retour d’information sur sa position est coupé. Il ne peut pas trouver un angle. Donc l’impulsion fixe la vitesse: 1,5 ms est l’arrêt, 2 ms est la pleine vitesse dans un sens et 1 ms est la pleine vitesse dans l’autre.
