## title

Alimentation régulée

## summary

Un régulateur 7805 transforme une alimentation irrégulière en 5 V stables.

## overview

Une pile ne donne pas une tension stable. Elle baisse peu à peu en se vidant. Une alimentation secteur peut aussi osciller. Beaucoup de circuits ont besoin de la même tension tout le temps.

Un **régulateur de tension** règle ce problème. Le 7805 reçoit une tension plus élevée et donne 5 V stables, tant que l’entrée reste un peu au-dessus de 5 V.

Il y a un prix à payer. Le régulateur ne fait que retenir la tension en trop. Il transforme ce surplus en chaleur. On appelle ça la **puissance perdue**. Plus l’écart entre l’entrée et la sortie est grand, plus il y a de chaleur.

Le régulateur a aussi besoin d’une **tension de déchet** (dropout). L’entrée doit être un peu plus haute que la sortie, sinon la sortie baisse aussi.

## components

- **Alimentation continue** : 9 V au départ. Tu peux la changer.
- **Condensateur** : 100 µF sur l’entrée. Il lisse les changements brusques.
- **Régulateur 7805** : trois broches. L’entrée, la masse et une sortie stable de 5 V.
- **Petit condensateur** : 100 nF sur la sortie. Il garde la sortie calme.
- **Résistance** : 330 Ω, pour protéger la LED.
- **LED** : verte. C’est la charge.

## circuit

Appuie sur **Lancer**. La LED verte s’allume avec 5 V stables.

Sélectionne l’alimentation et change sa **Tension**. À 12 V, la LED a exactement le même aspect. Le régulateur s’en sort.

Baisse-la maintenant à 5 V. La LED faiblit. L’entrée est trop basse pour que le régulateur tienne 5 V. C’est le dropout.

## maths

Il y a environ 2 V aux bornes de la LED. Le reste est aux bornes de la résistance :

$$ I = (5 − 2) / 330 ≈ 9 mA $$

En ce moment, {{ I(led-resistor) }} circule. Le régulateur fait chuter la tension en trop. Il gaspille :

$$ P = (Vin − 5) × I $$

Avec {{ supply.voltage }} en entrée, ça fait environ {{ (supply.voltage - 5) * I(led-resistor) : W }}. Seuls {{ 5 * I(led-resistor) : W }} arrivent à la charge.

## deeper:dropout

Un 7805 a besoin d’environ 2 V de plus à son entrée que ce qu’il donne en sortie. Il lui faut donc au moins 7 V en entrée. Un régulateur **à faible tension de déchet** (low-dropout) n’a besoin que de quelques dixièmes de volt de plus. C’est pour ça qu’on les utilise avec des piles : ils continuent à marcher quand la pile se vide, et ils gaspillent moins.
