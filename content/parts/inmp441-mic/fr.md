<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**INMP441** est un micro numérique MEMS sur une petite carte ronde. Au lieu d'une tension, il envoie des échantillons de son de 24 bits à une carte sur le bus I2S : la carte pilote SCK (l'horloge des bits) et WS (quel canal, gauche ou droite), et le micro répond sur SD.

Ses broches sont L/R, WS, SCK, SD, VDD et GND. Avec L/R à GND (ou laissé en l'air), il envoie sur le canal gauche ; avec L/R à VDD, sur le droit. Il fonctionne uniquement en 1,8–3,3 V : 5 V l'abîme. Lis-le avec la bibliothèque I2S en C ou machine.I2S en MicroPython, sur une carte qui a l'I2S, comme l'ESP32.

Règle le **Niveau sonore** (dB) et la **Hauteur du son** pendant une exécution : la lecture des échantillons les montre. Le simulateur n'utilise jamais le micro de ton ordinateur.
