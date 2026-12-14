<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MAX98357** est un petit amplificateur de classe D avec une entrée I2S. Une carte lui envoie le son sous forme de nombres, échantillon par échantillon, sur trois fils : l'horloge des bits (**BCLK**), l'horloge gauche-droite (**LRC**, aussi appelée sélection de mot) et les données (**DIN**). La puce retransforme les nombres en son et pilote un haut-parleur de 4 à 8 Ω avec jusqu'à 3 W, sans autres composants et sans câblage analogique qui capterait du ronflement.

Il est monté sur une petite carte avec un connecteur à sept broches (LRC, BCLK, DIN, GAIN, SD, GND et Vin) et un bornier à vis à deux voies pour le haut-parleur. Il fonctionne de 2,5 à 5,5 V. **SD** choisit ce qu'il joue selon sa tension : en l'air, la moyenne des canaux gauche et droit ; reliée à Vin, le gauche ; à travers une résistance, le droit ; reliée à GND, il s'éteint. **GAIN** règle le volume : en l'air c'est 9 dB, à GND 12 dB, à Vin 6 dB, et à travers 100 kΩ vers GND ou Vin 15 dB ou 3 dB.

Il convient aux projets ESP32 qui parlent ou jouent du son : alarmes, effets sonores, voix et radio par Internet. BCLK et LRC ne doivent pas être inversés, et DIN va à la broche sur laquelle la carte envoie.
