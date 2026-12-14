<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ventilateur de PC à 4 broches** est un ventilateur d'ordinateur en 12 V que tu peux commander.

Le fil bleu est la PWM. Envoie-lui un signal PWM pour régler la vitesse. Sans signal, il tourne à fond.

Le fil vert est le tachymètre. Il donne deux impulsions à chaque tour. Il est à drain ouvert, alors donne-lui une résistance de rappel. Compte les impulsions pour calculer la vitesse.

Relie le GND du ventilateur au GND de la carte.
