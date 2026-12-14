<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **anémomètre à coupelles** mesure la vitesse du vent. Trois coupelles sur un axe tournent avec le vent, et un aimant sur l'axe ferme un interrupteur à lames souples une fois par tour. L'interrupteur se ferme une fois par seconde pour chaque tranche de 2,4 km/h de vent.

Il a deux fils, A et B : les deux bouts de l'interrupteur. Relie l'un à une broche de la carte réglée en INPUT_PULLUP et l'autre à GND ; la broche lit LOW tant que l'interrupteur est fermé (ici, pendant la moitié de chaque tour). Compte les fronts descendants, de préférence avec une interruption, pendant quelques secondes : km/h = fermetures par seconde × 2,4.

Règle la **Vitesse du vent** pendant une exécution. Il va avec la girouette et le pluviomètre dans une station météo.
