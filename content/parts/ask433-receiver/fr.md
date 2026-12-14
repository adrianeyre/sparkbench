<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **récepteur 433 MHz** est la moitié qui écoute de la liaison radio 433 MHz. Quand un émetteur 433 MHz sur la même fréquence envoie, le récepteur recopie ses impulsions sur sa broche DATA, donc la carte qui reçoit voit les mêmes HIGH et LOW que ceux de la carte qui envoie.

C'est une longue carte verte à quatre broches : VCC, DATA, DATA et GND (les deux broches DATA sont reliées). Il lui faut 5 V : en dessous d'environ 4,5 V, il n'entend rien. Sa bobine verte avec le noyau en laiton le règle, et sa puce LM358 transforme le faible signal radio en niveaux logiques nets. Un fil de 17 cm sur le trou ANT aide.

Quand rien n'émet, le récepteur pousse son gain au maximum et DATA crépite de bruit au hasard. C'est pour cela qu'un programme utilise la bibliothèque RadioHead (`RH_ASK`) : elle attend un motif de départ, décode le message et vérifie sa somme, donc le bruit est ignoré. L'émetteur et le récepteur doivent utiliser la même vitesse, par exemple 2000 bits par seconde. Il convient aux sonnettes, aux télécommandes et aux balises de capteurs.
