<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **DS18B20** est une puce thermomètre numérique, ici scellée dans un tube en acier inoxydable au bout d'un câble étanche, pour pouvoir la plonger dans l'eau, la terre ou un congélateur. Elle mesure de −55 à 125 °C, à ±0,5 °C près, par pas de 0,5 °C jusqu'à 0,0625 °C selon la résolution choisie.

Elle parle sur le bus **1-Wire** : un seul fil de données, **DQ** (jaune), plus **VDD** (rouge) et **GND** (noir). La carte commence chaque message par une impulsion de reset, et chaque sonde a son propre code ROM de 64 bits, donc plusieurs sondes peuvent partager une broche. DQ a besoin d'une résistance de rappel de **4,7 kΩ** vers l'alimentation : la sonde et la carte ne font que tirer la ligne vers le bas.

Une mesure complète sur 12 bits prend 750 ms. Si tu lis avant d'avoir demandé une conversion, tu obtiens 85 °C, la valeur au démarrage.
