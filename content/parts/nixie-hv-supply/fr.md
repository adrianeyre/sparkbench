<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **alimentation haute tension pour nixie** est un petit convertisseur élévateur. Elle prend de 9 à 16 V d'une alimentation ordinaire et les transforme en environ **170 V** continus, dont les tubes nixie ont besoin pour briller. Un petit potentiomètre d'ajustement règle la sortie entre 140 et 200 V.

Relie VIN et GND à ton alimentation 12 V, et HV à la résistance d'anode du tube. L'entrée consomme plus de courant que la sortie n'en donne, car le convertisseur élève la tension : la puissance qui entre est égale à la puissance qui sort, plus un peu perdu en chaleur.

Elle ne peut donner que quelques milliampères, mais c'est largement assez pour une rangée de tubes.

**Sécurité :** 170 V peuvent donner une décharge douloureuse et dangereuse, et son condensateur reste chargé un moment après l'arrêt. Dans la vraie vie, ne touche jamais la broche HV quand elle est alimentée.

Elle sert à alimenter les tubes nixie.
