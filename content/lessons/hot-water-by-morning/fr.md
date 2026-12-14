## title

De l'eau chaude au matin

## summary

Un interrupteur horaire allume le chauffe-eau la nuit, pour que l'eau soit chaude à ton réveil.

## overview

Beaucoup de maisons chauffent leur eau dans un ballon avec un **thermoplongeur** : une grosse résistance chauffante plongée dans l'eau.

L'électricité peut coûter moins cher la nuit. Alors un **interrupteur horaire** allume le chauffe-eau tard dans la nuit, et l'éteint avant le matin. Le ballon garde l'eau chaude jusqu'à ce que tu en aies besoin.

Un interrupteur horaire est une horloge avec des contacts. Il les ferme à son **heure de marche** et les ouvre à son **heure d'arrêt**, chaque jour.

## components

- **Secteur** : 230 V alternatif.
- **Interrupteur horaire** : marche à 5 secondes, arrêt à 25 secondes.
- **Résistance chauffante** : 3000 W, comme un thermoplongeur. Elle chauffe l'eau à 80 °C.

## circuit

Appuie sur **Lancer**. L'horloge de la simulation démarre à minuit. Ici, chaque seconde remplace un temps bien plus long d'une vraie nuit.

Pendant les 5 premières secondes, l'eau reste froide. Puis l'interrupteur horaire se ferme et l'eau chauffe. À 25 secondes, il s'ouvre et l'eau refroidit lentement.

Sélectionne l'interrupteur horaire et change ses heures **Marche à** et **Arrêt à**.

## maths

Le chauffe-eau est allumé pendant :

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

Un chauffe-eau de 3000 W consomme 3 kW. En énergie, cela fait 3 kWh pour chaque heure où il est allumé :

$$ E = P × t $$

## deeper:off-peak

Les tarifs heures creuses font payer moins l'électricité utilisée la nuit, quand la demande est faible. L'interrupteur horaire est souvent réglé sur quelques heures avant l'aube. Un ballon bien isolé ne perd que quelques degrés par jour, donc l'eau chauffée à 4 h est encore chaude le soir. Beaucoup de ballons ont aussi un thermostat, qui coupe la résistance quand l'eau atteint environ 60 °C.
