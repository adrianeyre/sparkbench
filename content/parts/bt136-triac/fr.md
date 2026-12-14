<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **BT136** est un TRIAC. C'est comme deux SCR tête-bêche, il peut donc commuter le courant dans les deux sens. Cela en fait un interrupteur pour le courant alternatif.

Une impulsion sur la gâchette l'allume. Il reste allumé jusqu'à ce que le courant passe par zéro, ce que le courant alternatif fait deux fois par cycle. Il s'éteint alors tout seul.

Il se présente dans un boîtier TO-220 avec une languette métallique. Inscriptions vers toi et pattes vers le bas, les pattes sont la borne principale 1 (T1), la borne principale 2 (T2) et la gâchette (G). La languette est reliée à T2.

On l'utilise dans les variateurs de lampe et les commandes de vitesse de moteur. Un DIAC ou un opto-TRIAC le déclenche en cours de chaque demi-cycle. Plus il se déclenche tard, plus la lampe est faible. Sur l'établi, tout cela n'est qu'une simulation. Ne travaille jamais sur le vrai secteur.
