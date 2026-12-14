<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **DS1307** est une horloge temps réel : une puce qui compte les secondes, les minutes, les heures, les jours, les mois et les années, et donne la date et l'heure à une carte en I2C à l'adresse 0x68. L'horloge d'une carte repart de zéro à chaque mise sous tension. Celle-ci continue.

Il est monté sur une petite carte bleue avec un support pour une pile bouton CR2032. Tant que la carte est alimentée, l'horloge tourne sur VCC. Quand le courant coupe, elle continue sur la pile, donc l'heure est toujours juste quand tu rallumes. Retire la pile (désactive **Pile bouton en place**) et l'heure est perdue à chaque coupure : l'horloge repart, arrêtée, au 1er janvier 2000, jusqu'à ce qu'un Programme la règle.

Dans le simulateur, l'horloge démarre à la vraie date et à la vraie heure quand l'Exécution commence, et compte à la vitesse de l'Exécution. Sa Broche SQW peut donner un signal carré, 1 Hz pour des deux-points qui clignotent sur un cadran. Il a besoin d'environ 5 V : en dessous de 1,25 fois la tension de sa pile de 3 V (environ 3,75 V), il bascule sur la pile et ne répond plus, donc une alimentation de 3,3 V ne suffit pas.

Il convient aux horloges, aux minuteurs et aux enregistreurs de données qui doivent se souvenir de l'heure une fois débranchés.
