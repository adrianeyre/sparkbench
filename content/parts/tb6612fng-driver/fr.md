<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **pilote double de moteur TB6612FNG** fait tourner deux petits moteurs à courant continu en avant ou en arrière. Pour chaque moteur, IN1 et IN2 règlent le sens et PWM règle la vitesse ; STBY doit être à l'état haut pour qu'il fonctionne.

Il donne jusqu'à 1,2 A par moteur sous jusqu'à 15 V, et fonctionne avec une logique 3,3 V ou 5 V. Il perd bien moins de tension qu'un L298N, donc les moteurs reçoivent presque toute l'alimentation.

On l'utilise souvent dans les petits robots.
