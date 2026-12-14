## title

Des panneaux solaires sur le toit

## summary

Un panneau sur le toit alimente un onduleur, qui fait marcher les lampes d'une maison. Le panneau doit produire plus qu'elles ne consomment.

## overview

Les panneaux solaires sur un toit font face au soleil. Chacun donne jusqu'à environ 300 W en plein soleil. Un **onduleur** transforme leur courant continu en courant secteur pour la maison.

L'onduleur n'est pas parfait. Il perd un peu de puissance en chaleur, et il en utilise un peu pour fonctionner. Donc les panneaux doivent produire plus que ce que consomment les lampes et le reste.

Si le soleil passe derrière un nuage, les panneaux produisent moins. Les vraies maisons sont aussi reliées au réseau, qui complète.

## components

- **Panneau solaire** : 300 W en plein soleil.
- **Onduleur** : rendement d'environ 90 %, et il consomme 10 W lui-même.
- **Deux lampes** : une lampe de 100 W dans la cuisine et une de 60 W dans l'entrée.

## circuit

Appuie sur **Lancer**. Les deux lampes s'allument. Sélectionne le panneau solaire pour voir sa tension et son courant.

Baisse doucement son **Soleil**. D'abord, les lampes restent allumées. Quand le panneau ne peut plus donner assez de puissance, sa tension chute et l'onduleur s'arrête.

## maths

Les lampes consomment {{ kitchen.wattage + hall.wattage : W }}. L'onduleur ajoute 10 W et a un rendement de 90 %, donc le panneau doit donner :

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Le simulateur mesure {{ P(panel) }} venant du panneau.

## deeper:mppt

Un panneau donne sa puissance maximale à une seule tension, environ 31 V ici : son point de puissance maximale. Les vrais onduleurs solaires déplacent sans cesse leur tension d'entrée pour trouver ce point quand la lumière change. C'est le suivi du point de puissance maximale, ou MPPT. Sur un toit, les panneaux sont souvent câblés en chaînes de dix ou plus, donc l'onduleur voit plusieurs centaines de volts.
