## title

Le grille-pain qui saute

## summary

Une coupure éteint le grille-pain une fois, quand le pain est grillé, et reste éteinte.

## overview

Un grille-pain ne garde pas ton pain au chaud. Il le chauffe une fois, puis il s'arrête et fait sauter les tartines.

Son interrupteur est donc une **coupure**, pas un thermostat normal. Elle s'ouvre une fois quand il fait assez chaud, puis elle reste ouverte. Elle ne se referme pas quand le grille-pain refroidit. Il faut rabaisser le levier pour la tranche suivante.

Les bouilloires marchent pareil. La vapeur touche un disque bilame, qui bascule et éteint la bouilloire.

## components

- **Secteur** : 230 V alternatif.
- **Thermostat** : son **Action** est réglée sur **Couper une fois**, à 150 °C.
- **Résistance chauffante** : 1000 W. Seule, elle atteindrait 250 °C.

## circuit

Appuie sur **Lancer** et sélectionne la résistance chauffante. Elle chauffe vite.

À 150 °C, la coupure s'ouvre. La résistance commence à refroidir, et la coupure reste ouverte, même une fois froide. Sélectionne le thermostat pour voir ses contacts.

Appuie de nouveau sur **Lancer** pour la tranche suivante.

## maths

Laissée allumée, la résistance atteindrait {{ heater.maxTemperature : °C }}. Elle coupe à {{ thermostat.setTemperature : °C }}. Le temps que cela prend est :

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Avec un temps de chauffe τ de {{ heater.warmUpTime : s }}, cela fait environ {{ heater.warmUpTime * 0.83 : s }}. Monte la consigne pour un pain plus grillé.

## deeper:real-toasters

Beaucoup de vrais grille-pain utilisent une minuterie, pas un thermostat. Un petit condensateur se charge à travers une résistance ; quand il atteint une certaine tension, un électroaimant lâche le levier et les tartines sautent. Le bouton de brunissage change la résistance, donc le temps. Les vieux grille-pain utilisaient un bilame chauffé par sa propre petite résistance.
