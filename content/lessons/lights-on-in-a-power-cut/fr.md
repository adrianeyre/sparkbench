## title

De la lumière pendant une coupure

## summary

Une batterie de secours se charge sur le secteur. Quand le secteur est coupé, sa batterie garde la lumière.

## overview

Pendant une **coupure de courant**, le secteur s'arrête. Lampes, frigos et box s'arrêtent tous.

Une **batterie de secours** règle ça. Tant que le secteur est là, elle charge une grosse batterie. La batterie alimente un **onduleur**, qui produit du courant secteur pour les lampes.

Quand le secteur est coupé, rien ne change pour les lampes. Elles marchaient sur la batterie depuis le début. La batterie arrête juste d'être chargée.

## components

- **Secteur** : 230 V alternatif.
- **Batterie de secours** : une batterie de 24 V avec un chargeur. Son voyant vert est allumé pendant la charge.
- **Onduleur** : transforme le courant continu de la batterie en courant secteur.
- **Lampe** : 60 W.

## circuit

Appuie sur **Lancer**. La lampe est allumée et le voyant vert de charge aussi.

Sélectionne le secteur et décoche **Allumé**, comme lors d'une coupure. Le voyant de charge s'éteint, mais la lampe reste allumée.

## maths

La lampe consomme {{ lamp.wattage : W }}. L'onduleur a un rendement de 90 % et consomme 10 W lui-même, donc la batterie donne :

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Une batterie de 24 V qui stocke 100 Ah contient 2,4 kWh, donc elle pourrait faire marcher cette lampe pendant de nombreuses heures.

## deeper:ups

L'onduleur (ASI, alimentation sans interruption) d'un ordinateur marche ainsi. Une ASI « en ligne » alimente toujours sa charge par son onduleur, donc il n'y a aucune coupure quand le secteur tombe. Une ASI « standby », moins chère, alimente la charge par le secteur et bascule sur son onduleur en quelques millisecondes quand le secteur tombe.
