<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type Pico W** est la carte de type Pico avec le Wi-Fi en plus. Elle a la même puce RP2040, les mêmes 40 broches dans le même ordre et la même logique 3,3 V, plus une puce Wi-Fi sous un petit capot métallique, avec son antenne imprimée au bout de la carte.

Sa propre LED est reliée à la puce Wi-Fi, pas au RP2040. En MicroPython, on l'allume avec `Pin("LED")` ; `Pin(25)` ne fait rien de visible. Garde les signaux 5 V loin de ses broches.

Utilise-la pour des projets MicroPython ou C qui communiquent en Wi-Fi : envoyer des mesures de capteur à un serveur et les relire sur une autre carte. Dans Sparkbench, le réseau est un faux réseau à l'intérieur de ton navigateur.
