<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **LM35** est un capteur de température dans un boîtier TO-92 à trois pattes. Sa sortie, **VOUT**, vaut **10 mV par degré Celsius** : 0,25 V à 25 °C et 1 V à 100 °C. Pas de calibration ni de bibliothèque : lis-le avec `analogRead` et multiplie.

Avec la face plate vers toi, les pattes sont **+VS**, **VOUT** et **GND**. Il fonctionne de 4 à 30 V et ne consomme qu'environ 60 µA, donc il s'échauffe à peine. Câblé de cette façon simple, il mesure d'environ 2 °C jusqu'à 150 °C.

Sur une carte en 5 V, chaque pas d'un CAN 10 bits vaut environ 0,5 °C.
