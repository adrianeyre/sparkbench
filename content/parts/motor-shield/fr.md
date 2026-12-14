<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **shield moteurs** est un shield qui s'empile sur une carte de type Uno ou Mega et fait tourner des moteurs. Il porte deux puces de commande de moteurs L293D et une puce de verrou 74HC595. Ensemble, elles pilotent quatre moteurs à courant continu (M1 à M4) ou deux moteurs pas à pas (M1 avec M2, et M3 avec M4), chacun en avant ou en arrière à sa propre vitesse.

Le sens des moteurs voyage sous forme d'un octet à travers le verrou, sur les broches 8, 4, 12 et 7. La vitesse de chaque moteur à courant continu est du PWM sur sa propre broche : 11 pour M1, 3 pour M2, 6 pour M3 et 5 pour M4. Deux connecteurs pour servomoteurs sont sur les broches 10 (SER1) et 9 (SERVO_2).

Les moteurs demandent plus de courant que l'USB de la carte ne peut en donner, donc ils ont leur propre alimentation sur le bornier **EXT_PWR**. Sans rien sur EXT_PWR, les moteurs ne tournent pas. En C, tu utilises la bibliothèque `AFMotor` : `AF_DCMotor motor(1);`, puis `motor.setSpeed(200);` et `motor.run(FORWARD);`.
