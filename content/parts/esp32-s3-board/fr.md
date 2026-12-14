<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte ESP32-S3** est une carte à microcontrôleur rapide construite autour du module ESP32-S3-WROOM-1. Elle a le Wi-Fi et le Bluetooth, 44 broches dont 20 entrées analogiques, et du PWM sur chaque broche GPIO. Elle fonctionne en 3,3 V, donc ne branche pas de signaux 5 V directement sur ses broches.

Elle a deux prises USB-C : l'une passe par une puce USB-série pour le téléversement et le moniteur série, l'autre va directement à l'USB de la puce. Sa LED RVB sur GPIO 48 est une LED adressable : tu règles sa couleur avec du code NeoPixel.

Elle est large, donc elle couvre la plupart des rangées d'une plaque d'essai. Utilise-la pour des objets Wi-Fi qui demandent beaucoup d'entrées, programmés en C ou en MicroPython.
