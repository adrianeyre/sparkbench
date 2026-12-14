<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type D1 mini** est une petite carte Wi-Fi ESP8266, à peu près de la taille d'un timbre. La puce Wi-Fi et sa mémoire flash sont sous un capot métallique, directement sur la carte. Elle fonctionne en 3,3 V, avec les broches D0 à D8, une entrée analogique (A0), et des broches 5 V et 3,3 V pour le reste de ton circuit.

Sa LED bleue est sur D4 et s'allume quand cette broche est LOW. Tu la programmes en C ou en MicroPython. Pour économiser une pile, elle peut passer en sommeil profond, mais elle ne se réveille que si tu relies D0 à RST : quand le sommeil se termine, D0 envoie une impulsion LOW et réinitialise la carte.

Utilise-la pour des capteurs Wi-Fi qui se réveillent, envoient une mesure et se rendorment. Dans Sparkbench, le réseau est un faux réseau à l'intérieur de ton navigateur.
