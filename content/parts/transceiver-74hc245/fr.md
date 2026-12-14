<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **74HC245** fait passer huit signaux entre deux côtés, A et B. On l'appelle un émetteur-récepteur de bus.

Quand DIR est à l'état haut, B0 à B7 recopient A0 à A7. Quand DIR est à l'état bas, A recopie B. Chaque sortie est forte, il peut donc renforcer des signaux faibles.

Quand OĒ est à l'état haut, il lâche les deux côtés. D'autres puces peuvent alors utiliser les mêmes fils. C'est comme cela que beaucoup de puces partagent un même bus de données.

Il fonctionne de 2 V à 6 V, et il a 20 broches.
