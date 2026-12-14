<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **SHT31** mesure la température et l'humidité, et c'est l'un des capteurs bon marché les plus précis : environ ±0,3 °C et ±2 % d'humidité. Il envoie chaque mesure avec une somme de contrôle, donc une carte peut savoir si le message a été brouillé en route.

Il est monté sur une petite carte bleue avec VIN, GND, SCL, SDA, AD et AL. Un régulateur lui permet de fonctionner en 3,3 V ou en 5 V. Il parle I2C à 0x44, ou 0x45 si tu mets AD à l'état haut, donc deux peuvent partager un bus. AL est une sortie d'alerte pour laquelle la carte peut fixer des limites.

À l'intérieur se trouve un petit chauffage. Allume-le et la mesure monte de quelques degrés : il sert à sécher le capteur après un séjour dans un air très humide.
