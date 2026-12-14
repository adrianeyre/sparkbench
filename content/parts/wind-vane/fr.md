<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **girouette** indique dans quelle direction souffle le vent. Sa queue fait tourner un aimant au-dessus de huit interrupteurs à lames souples, chacun avec sa propre résistance ; entre deux interrupteurs, les deux se ferment, donc elle a 16 positions, chacune avec sa propre résistance, de 688 Ω à 120 kΩ.

Elle a deux fils, A et B. Mets une résistance de 10 kΩ entre un fil et 5 V, relie l'autre fil à GND, et lis le point du milieu sur une broche analogique : chaque direction donne sa propre tension. Associe la mesure à la valeur la plus proche dans un tableau des 16 directions (le nord est à 33 kΩ, l'est à 1 kΩ, le sud à 3,9 kΩ, l'ouest à 120 kΩ).

Règle la **Direction du vent** par pas de 22,5° pendant une exécution ; elle se cale sur la plus proche de ses 16 directions.
