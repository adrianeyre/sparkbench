<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **capteur TDS** mesure les solides dissous totaux : la quantité de sel, de minéraux et d'autres choses dissoutes dans l'eau, en parties par million (ppm). L'eau du robinet est souvent à 100–300 ppm, l'eau de pluie proche de 0.

Une sonde à deux broches va dans l'eau et son câble se branche sur une petite carte à trois broches : A (le signal), + (3,3–5,5 V) et −. A va de 0 V jusqu'à environ 2,3 V pour 0 à 1000 ppm, selon la courbe cubique de la carte : ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. L'eau chaude conduit mieux, donc la mesure monte d'environ 2 % pour chaque °C au-dessus de 25 °C ; un programme la corrige en divisant la tension par 1 + 0,02 × (température − 25).

Règle les **Solides dissous (TDS)** et la **Température** de l'eau pendant une exécution.
