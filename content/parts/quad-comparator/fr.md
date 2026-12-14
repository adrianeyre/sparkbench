<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **LM339** contient quatre comparateurs dans une seule puce. Un comparateur regarde laquelle de ses deux entrées a la tension la plus haute et commute sa sortie pour l'indiquer.

C'est une puce à 14 broches avec une encoche ou un point qui marque la broche 1. La broche 3 va à l'alimentation positive et la broche 12 à la masse. Ses sorties sont à collecteur ouvert : elles peuvent tirer vers la masse mais pas pousser vers le haut. Chaque sortie a besoin d'une résistance de rappel vers l'alimentation pour donner un état haut.

Utilise-la pour construire des détecteurs de fenêtre qui repèrent une tension trop haute ou trop basse, et des indicateurs de niveau à LED.
