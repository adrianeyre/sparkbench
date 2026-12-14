<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module pilote de moteur L298N** fait tourner deux moteurs à courant continu en avant ou en arrière. Tu règles la vitesse de chaque moteur avec du PWM, de rapides impulsions marche/arrêt, sur les broches ENA et ENB.

C'est une carte avec un grand dissipateur, des borniers à vis pour les moteurs et l'alimentation, et des broches IN1 à IN4. Une entrée à l'état haut et sa partenaire à l'état bas font tourner le moteur ; les deux pareilles l'arrêtent. Les sorties perdent environ 2 V, et une LED rouge montre qu'il est alimenté.

On l'utilise souvent pour les deux moteurs de roues d'un robot.
