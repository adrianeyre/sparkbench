<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **VL53L0X** est un capteur de distance laser. Il envoie une impulsion de lumière laser infrarouge invisible et mesure le temps que la lumière met à revenir : son temps de vol. Cela donne la distance en millimètres, de quelques centimètres jusqu'à environ 2 m, et la couleur de la cible ne le gêne pas.

Il est monté sur une petite carte avec six broches : VIN, GND, SCL, SDA, GPIO1 et XSHUT. Il fonctionne en 3,3 V ou en 5 V et répond à l'adresse I2C 0x29. Maintiens XSHUT à l'état bas et il s'éteint ; c'est ainsi qu'on donne des adresses différentes à deux capteurs : garde-en un éteint, change l'adresse de l'autre, puis laisse le premier démarrer. GPIO1 passe à l'état bas quand une mesure est prête.

Chaque mesure prend environ 33 ms par défaut ; un budget de temps plus long donne des mesures plus stables. Il convient à la détection d'obstacles pour un robot, à la détection de mains et à la mesure précise de courtes distances.
