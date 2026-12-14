## title

Piloter un moteur

## summary

Un transistor commande un moteur, et une diode absorbe le coup quand il s’arrête.

## overview

Un moteur a besoin de beaucoup plus de courant qu’une LED. Un petit interrupteur ou une broche de microcontrôleur ne peut pas le porter. Alors un **transistor** fait le gros travail. Un petit courant dans sa base laisse passer un grand courant dans le moteur.

Un moteur est aussi une bobine de fil. Quand tu coupes le courant, la bobine repousse. Elle fait un pic de tension court et haut. C’est le **coup**. Il peut abîmer le transistor.

Une **diode de roue libre** règle ça. Elle se place aux bornes du moteur, à l’envers. Normalement, elle ne fait rien. Quand le coup arrive, elle donne au courant un chemin sûr autour de la bobine.

## components

- **Pack de piles**: 4 piles AA, environ 6 V.
- **Interrupteur**: remplace un bouton ou une broche de microcontrôleur. Il démarre éteint.
- **Résistance de base**: 2,2 kΩ. Elle limite le courant de base.
- **Transistor Darlington**: un TIP120. Il commande le moteur.
- **Moteur à courant continu**: la charge.
- **Diode de redressement**: la diode de roue libre, aux bornes du moteur.

## circuit

Appuie sur **Lancer**. Le moteur est immobile.

Sélectionne l’interrupteur et coche **Allumé**. Le moteur démarre. Ça prend un moment, car il a du poids à mettre en mouvement.

Éteins de nouveau. Le moteur ralentit jusqu’à l’arrêt. La diode prend le coup, donc le transistor reste en sécurité.

## maths

La résistance de base fixe le courant de base. Le Darlington a besoin d’environ 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Cela fait environ {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Le transistor le transforme en un courant de moteur bien plus grand.

Un moteur qui tourne fabrique sa propre tension, la **force contre-électromotrice**. Elle pousse contre la pile. Donc un moteur qui tourne prend moins de courant qu’un moteur bloqué. En ce moment, le moteur prend {{ I(motor) }}, et sa puissance est {{ P(motor) }}.

## deeper:speed

Pour changer la vitesse d’un moteur, allume-le et éteins-le très vite. C’est la **PWM**. S’il est allumé la moitié du temps, le moteur reçoit environ la moitié de la puissance. La diode compte encore plus ici, car le coup se produit à chaque cycle.
