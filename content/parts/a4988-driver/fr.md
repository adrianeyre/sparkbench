<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **pilote pas à pas A4988** est une petite carte qui commande un moteur pas à pas bipolaire comme le NEMA 17. Chaque impulsion sur STEP fait avancer le moteur d'un pas, et DIR choisit le sens.

MS1, MS2 et MS3 choisissent les micropas : pas entiers, demi-pas, quarts, huitièmes ou seizièmes de pas, pour un mouvement plus doux. Un petit réglage fixe la limite de courant pour protéger le moteur. La logique est alimentée sur VDD, et le moteur par VMOT, de 8 à 35 V. Allumer l'alimentation du moteur sans celle de la logique est une erreur.

C'est le pilote de nombreuses imprimantes 3D et machines CNC.
