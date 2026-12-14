<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **phototransistor IR** est un transistor commandé par la lumière plutôt que par un fil de base. La lumière infrarouge qui tombe dessus laisse passer du courant de son collecteur à son émetteur : plus il y a de lumière, plus il y a de courant, jusqu'à ce qu'il soit complètement passant. Sa lentille sombre bloque la plupart de la lumière ordinaire, donc il voit surtout l'infrarouge.

Il ressemble à une LED de 5 mm avec deux broches. La plus courte, du côté du méplat, est le collecteur (C) ; la plus longue est l'émetteur (E). Mets une résistance de l'alimentation au collecteur et l'émetteur à la masse : la tension du collecteur baisse alors quand la lumière augmente. Lis-la avec une broche analogique, ou laisse-la commander une broche numérique.

On l'utilise pour détecter le faisceau d'une LED IR : dans les barrières lumineuses, les compteurs, les récepteurs de télécommande et les capteurs de ligne.
