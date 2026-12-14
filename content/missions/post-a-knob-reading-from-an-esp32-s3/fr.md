## title

Envoie la lecture d'un bouton depuis un ESP32-S3

## summary

Une carte de type ESP32-S3 peut rejoindre le Wi-Fi. Branche un bouton à la broche IO4 et la carte envoie sa lecture à un faux serveur.

## complete

Ta carte a rejoint le faux Wi-Fi et envoyé la lecture du bouton. Le bouton est un diviseur de tension : sa patte du milieu donne une tension entre 0 V et 3,3 V, et le CAN de la carte la transforme en nombre. La LED RVB de la carte devient verte quand un POST réussit. Rien ne quitte ton navigateur.

## step:add-knob

La **carte type ESP32-S3** est sur l'établi, son programme chargé. Ajoute un **potentiomètre** (un bouton). Une patte extérieure va à la broche **3V3** de la carte et l'autre à sa broche **GND**. Sa patte du milieu va à la broche **IO4**. Appuie sur **Indice** pour voir où.

## step:run

Appuie sur **Lancer** et ouvre le **Moniteur réseau**. Attends quelques secondes. Chaque POST porte la lecture du bouton.

## tip:run

Appuie sur **Lancer**, puis ouvre le **Moniteur réseau** et attends quelques secondes.

## hint:needs-knob

Fais glisser un **potentiomètre** du tiroir **Composants**.

## hint:knob-not-on-io4

La patte du milieu du bouton doit partager une colonne avec la broche **IO4** de la carte.

## hint:knob-not-on-3v3

Une patte extérieure du bouton doit partager une colonne avec la broche **3V3** de la carte.

## hint:knob-not-on-gnd

L'autre patte extérieure doit partager une colonne avec la broche **GND** de la carte.

## hint:no-post

Appuie sur **Lancer** et attends quelques secondes. La carte doit d'abord rejoindre le Wi-Fi.

## deeper:adc-reading

L'ESP32-S3 a un CAN de 12 bits, donc il lit de 0 à 4095. Avec le bouton au milieu, IO4 est à environ 1,65 V, donc la lecture vaut à peu près la moitié de 4095. Tourne le bouton et le POST suivant montre un nouveau nombre.
