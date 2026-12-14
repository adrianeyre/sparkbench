## title

Pannes de commande d'éclairage

## summary

Un variateur, un détecteur de mouvement et une minuterie commandent chacun une lampe. Trouve l'unique erreur.

## question:dimmer-down

Le variateur est bien câblé, mais la lampe est éteinte. Qu'est-ce qui ne va pas ?

## hint:dimmer-down

Regarde les Réglages du variateur.

## explain:dimmer-down

Le niveau du variateur est à 0 %, donc il ne laisse jamais passer de courant. Monte-le pour allumer la lampe.

## question:dimmer-no-live

La lampe est éteinte quel que soit le niveau du variateur. Quel Fil est mauvais ?

## hint:dimmer-no-live

Suis la borne L du variateur jusqu'à l'alimentation.

## explain:dimmer-no-live

La borne L du variateur est reliée au neutre de l'alimentation, donc il n'a pas de phase à découper. Relie-la au L de l'alimentation.

## question:dimmer-bypassed

Le circuit de la lampe du variateur est en court-circuit dès que le courant est mis. Quel Fil ne devrait pas être là ?

## hint:dimmer-bypassed

Regarde la borne Lout du variateur.

## explain:dimmer-bypassed

Un Fil en trop relie la borne Lout du variateur au neutre de l'alimentation. Le variateur lui envoie la phase et le courant est énorme. Retire le Fil.

## question:pir-override-short

Un détecteur de mouvement et un interrupteur manuel alimentent tous deux la lampe du porche. L'alimentation est en court-circuit. Quel Fil est mauvais ?

## hint:pir-override-short

Suis la borne L1 de l'interrupteur manuel.

## explain:pir-override-short

La borne L1 de l'interrupteur manuel va au neutre de l'alimentation, pas à la lampe. Quand l'interrupteur est allumé, il relie la phase au neutre. Relie-la au L de la lampe.

## question:timer-override-dark

Une minuterie et un interrupteur manuel alimentent tous deux une lampe d'escalier. La lampe est éteinte. Quel Fil est mauvais ?

## hint:timer-override-dark

Suis la borne COM de l'interrupteur manuel jusqu'à l'alimentation.

## explain:timer-override-dark

La borne COM de l'interrupteur manuel va au neutre de l'alimentation, donc il n'a pas de phase à transmettre à la lampe. Relie-la au L de l'alimentation.
