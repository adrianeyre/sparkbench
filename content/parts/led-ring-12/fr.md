<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cet **anneau de LED RVB** a 12 LED de couleur en cercle. Chaque LED contient une minuscule puce (style WS2812B), donc tu peux donner à chaque LED sa propre couleur.

La carte envoie toutes les couleurs sur un seul fil de données vers DIN. Chaque LED garde sa couleur et passe le reste par DOUT, donc les anneaux et les rubans peuvent être chaînés.

Chaque LED tire jusqu'à 60 mA en blanc total. Une petite résistance (300 à 500 Ω) sur le fil de données et un gros condensateur sur l'alimentation aident à bien fonctionner. Il fonctionne en 5 V.
