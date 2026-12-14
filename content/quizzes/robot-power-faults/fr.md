## title

Pannes d'alimentation du robot

## summary

Un interrupteur envoie le courant d'un bloc de piles aux deux moteurs de roues d'un robot, avec une LED pour montrer qu'il est allumé. Trouve ce qui ne va pas.

## question:switch-off

Les roues du robot ne tournent pas et la LED d'état est éteinte. Qu'est-ce qui ne va pas ?

## hint:switch-off

Regarde l'interrupteur entre le bloc et le robot.

## explain:switch-off

L'interrupteur est éteint, donc la boucle depuis le bloc est ouverte. Sélectionne-le et coche **Allumé** : les roues tournent et la LED s'allume.

## question:loose-switch

L'interrupteur est allumé, mais les roues du robot ne tournent pas et la LED d'état est éteinte. Qu'est-ce qui ne va pas ?

## hint:loose-switch

Regarde où vont les pattes de l'interrupteur.

## explain:loose-switch

Une patte de l'interrupteur est dans une rangée à part, donc elle n'est reliée à rien. Le courant ne peut pas atteindre le robot tant que la patte n'est pas revenue dans la rangée avec les Fils du robot.

## question:status-led-backwards

Les roues tournent, mais la LED d'état reste éteinte. Qu'est-ce qui ne va pas ?

## hint:status-led-backwards

Une LED ne laisse passer le courant que dans un sens.

## explain:status-led-backwards

La LED est à l'envers. Sa longue patte (l'anode) doit être tournée vers le côté + après l'interrupteur. Retourne-la et elle montrera que le robot est alimenté.

## question:short-across-pack

Un fil a été ajouté, et maintenant le bloc de piles chauffe et le robot ne fait rien. Qu'est-ce qui ne va pas ?

## hint:short-across-pack

Cherche un fil qui relie + directement à −.

## explain:short-across-pack

Un fil relie le côté + directement au côté −. C'est un court-circuit : le bloc envoie un courant énorme dans le fil et rien n'arrive au robot. Enlève le fil.
