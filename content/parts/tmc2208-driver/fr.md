<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **TMC2208** est un pilote de moteur pas à pas presque silencieux. Il se met dans le même support StepStick qu'un A4988.

VIO reçoit le 3,3 V ou le 5 V de la carte. VM reçoit l'alimentation du moteur, jusqu'à 36 V. EN à l'état bas l'active.

Chaque impulsion sur STEP fait avancer le moteur d'un micropas. DIR choisit le sens de rotation.

MS1 et MS2 choisissent 8, 2, 4 ou 16 micropas pour chaque pas. Avec les deux à l'état bas, il en utilise 8.
