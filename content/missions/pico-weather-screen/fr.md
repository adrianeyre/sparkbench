<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Un écran météo Pico en Python

## summary

Construis un petit écran météo : un programme Python sur la carte type Pico lit un DHT22 et affiche sa mesure sur un écran OLED.

## complete

Ton écran météo marche. Un capteur, un écran et quelques lignes de Python : c’est comme ça qu’un thermostat de maison te montre la pièce.

## step:add-sensor

La **carte type Pico** a un programme **Python** chargé. Sélectionne la carte pour le lire. Toutes les deux secondes, il demande au **DHT22** la température et l’humidité (à quel point l’air est humide), puis il les affiche sur un écran.

Ajoute d’abord le **DHT22**. Relie sa broche **VCC** à **3V3**, sa broche **DATA** à **GP15** et sa broche **GND** à **GND**.

## step:add-screen

Ajoute maintenant l’**écran OLED**. Il parle en **I2C** : deux fils, **SDA** pour les données et **SCL** pour l’horloge. Relie **GND** à **GND**, **VCC** à **3V3**, **SCL** à **GP5** et **SDA** à **GP4**.

## step:run-it

Appuie sur **Lancer**. Après un moment, l’écran montre la température et l’humidité. Sélectionne le DHT22 et change sa **Température** : l’écran suit deux secondes plus tard.

## tip:run-it

Appuie sur **Lancer** et regarde l’écran OLED.

## hint:sensor-not-wired

Le DHT22 a trois fils à relier : **VCC** à **3V3**, **DATA** à **GP15** et **GND** à **GND**. Sa troisième broche reste vide.

## hint:screen-not-wired

L’écran a besoin de quatre fils : **GND** à **GND**, **VCC** à **3V3**, **SCL** à **GP5** et **SDA** à **GP4**. Vérifie que SDA et SCL ne sont pas inversés.

## hint:screen-blank

L’écran ne montre pas encore de mesure. Laisse-le tourner un moment. S’il reste vide, lis l’erreur sous le code : elle donne la ligne qui a échoué.

## deeper:one-wire

Le DHT22 envoie toute sa mesure sur un seul fil DATA : 40 bits, faits d’impulsions courtes et longues. `sensor.measure()` demande une mesure et décode les impulsions. Le capteur a besoin d’environ deux secondes entre deux mesures, alors le programme attend deux secondes.

## deeper:i2c

L’I2C permet à plusieurs composants de partager les deux mêmes fils. Chacun a une adresse, et l’écran répond à 0x3C. Le programme ne la donne jamais : `SSD1306_I2C` utilise 0x3C sauf si tu lui en donnes une autre.
