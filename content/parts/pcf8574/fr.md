<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **PCF8574** donne à une carte huit broches de plus, **P0** à **P7**, en I2C. La carte écrit un octet pour régler les huit d'un coup et lit un octet pour les voir toutes.

Une broche réglée à 0 tire fort vers la masse, donc elle peut absorber le courant d'une LED câblée à l'alimentation. Une broche réglée à 1 n'est qu'une faible résistance de rappel, donc un bouton vers la masse peut la tirer vers le bas, et la carte la lit comme une entrée. C'est pourquoi chaque broche démarre à 1 et pourquoi les LED branchées dessus s'allument quand la broche est à 0.

**A0**, **A1** et **A2** fixent son adresse de 0x20 à 0x27, donc huit peuvent partager un bus. **INT** passe à l'état bas quand une entrée change, jusqu'à ce que la carte lise les broches. Il fonctionne de 2,5 V à 6 V.

C'est la puce du module placé derrière la plupart des écrans LCD à caractères, et on l'utilise pour des boutons, des LED et des claviers en plus.
