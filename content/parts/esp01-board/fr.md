<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module de type ESP-01** est une minuscule carte qui n'est guère plus qu'une puce Wi-Fi ESP8266, sa mémoire flash et une antenne imprimée en cuivre. Il fonctionne en 3,3 V et n'a que huit broches sur deux rangées : 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0 et GPIO 2.

Il n'a ni prise USB, ni régulateur de tension, ni circuit de réinitialisation à lui. Relie CH_PD (activation de la puce) au 3,3 V, sinon il ne démarre jamais, et ne lui donne jamais 5 V. Sa LED bleue est sur la broche TX et s'allume quand cette broche est LOW. Deux rangées de broches aussi proches ne rentrent pas dans une plaque d'essai, donc il se pose sur l'établi et tu câbles chaque broche.

Utilise-le pour ajouter le Wi-Fi à un petit appareil : un bouton sur GPIO 0 ou une LED sur GPIO 2 qui communique avec le réseau, programmé en C. Dans Sparkbench, le réseau est un faux réseau à l'intérieur de ton navigateur.
