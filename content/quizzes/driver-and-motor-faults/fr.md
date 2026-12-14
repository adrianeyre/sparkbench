## title

Pilotes et moteurs en panne

## summary

Chaque circuit devrait fonctionner, mais une chose cloche. Trouve-la.

## question:kicker-flyback

Un transistor devrait actionner ce solénoïde de 5 V quand il s’allume, mais le circuit court-circuite. Qu’est-ce qui ne va pas ?

## hint:kicker-flyback

Regarde la diode aux bornes du solénoïde. Dans quel sens sa bande doit-elle être tournée ?

## explain:kicker-flyback

La diode est à l’envers. Sa bande doit être tournée vers +, pour qu’elle ne conduise que lorsque la bobine rebondit. Retournée, elle relie + au transistor et court-circuite l’alimentation.

## question:sn754410-enable

Ce SN754410 devrait faire tourner le moteur, mais le moteur reste immobile. L’interrupteur est sur marche. Qu’est-ce qui ne va pas ?

## hint:sn754410-enable

Un pont a besoin que sa broche d’activation soit au niveau haut avant de piloter le moteur.

## explain:sn754410-enable

La broche 1, la broche d’activation, n’est pas reliée à +. Avec l’activation au niveau bas, les sorties de la puce restent éteintes, quoi que disent les entrées.

## question:tb6612-standby

Ce TB6612FNG devrait faire tourner le moteur, mais le moteur reste immobile. Qu’est-ce qui ne va pas ?

## hint:tb6612-standby

Le TB6612FNG a une broche qui allume ou éteint toute la puce.

## explain:tb6612-standby

STBY, la broche de veille, n’est pas reliée à +. La puce reste endormie tant que STBY ne passe pas au niveau haut, donc le moteur ne reçoit rien.

## question:l298n-ground

Ce module L298N devrait faire tourner le moteur, mais rien ne se passe. Qu’est-ce qui ne va pas ?

## hint:l298n-ground

Un module pilote a besoin d’un chemin de retour vers le côté − de l’alimentation.

## explain:l298n-ground

La broche GND du module n’est pas reliée au rail −. Sans masse, aucun courant ne peut traverser le module, donc le moteur ne tourne pas.

## question:uln2803-ground

Un ULN2803 devrait allumer la LED et attirer le solénoïde, mais les deux restent éteints. Qu’est-ce qui ne va pas ?

## hint:uln2803-ground

La puce tire ses sorties vers le bas. Où va ce courant ?

## explain:uln2803-ground

La broche 9, la masse de la puce, n’est pas reliée à −. Chaque interrupteur de sortie finit à cette broche, donc rien ne peut absorber de courant.

## question:uln2003-led-backwards

Un réseau ULN2003 devrait allumer cette LED rouge, mais la LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:uln2003-led-backwards

Regarde les pattes de la LED. Dans quel sens le courant la traverse-t-il ?

## explain:uln2003-led-backwards

La LED est à l’envers. Sa patte longue (l’anode) doit être tournée vers le côté + et sa patte courte vers la sortie de la puce.
