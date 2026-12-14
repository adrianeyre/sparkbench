<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **pilote pas à pas DRV8825** fonctionne comme l'A4988 : les impulsions sur STEP font avancer un moteur pas à pas bipolaire, et DIR choisit le sens. Il supporte jusqu'à 45 V et peut diviser chaque pas en 32 micropas.

Il fabrique lui-même son alimentation logique à partir de celle du moteur, donc il n'a pas de broche VDD. M0, M1 et M2 choisissent la taille du micropas, et la broche FLT passe à l'état bas si la puce se coupe.

On l'utilise quand un moteur pas à pas a besoin de plus de tension ou d'un mouvement plus doux.
