<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MH-Z19** mesure le dioxyde de carbone (CO₂) avec de la lumière infrarouge (NDIR) : le CO₂ absorbe une couleur d'infrarouge, donc moins cette lumière traverse sa chambre dorée, plus il y a de CO₂. Il mesure de 400 à 5000 ppm. L'air frais dehors est à environ 420 ppm ; une salle de classe mal aérée peut dépasser 1500.

Il répond à des commandes de 9 octets en série à 9600 bauds (niveaux 3,3 V, donc il marche avec les cartes en 5 V et en 3,3 V) et donne aussi le niveau en PWM : à l'état haut pendant 2 ms plus 1 ms pour chaque 5 ppm sur chaque cycle de 1004 ms, à lire avec pulseIn. Il lui faut 5 V et il préchauffe pendant environ une minute, en donnant 400 ppm jusque-là. Maintenir HD à l'état bas pendant 7 secondes règle le niveau actuel comme 400 ppm.

Il convient aux mesureurs de CO₂ qui disent quand ouvrir une fenêtre.
