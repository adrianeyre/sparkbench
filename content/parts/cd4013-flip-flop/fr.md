<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4013** contient deux bascules D. Chacune retient un bit.

Quand CLK passe de l'état bas à l'état haut, Q recopie D. Le reste du temps, Q garde sa valeur. Q̄ est toujours l'inverse de Q.

SET et RST agissent tout de suite, sans l'horloge. Un état haut sur SET met Q à l'état haut, et un état haut sur RST le met à l'état bas. Garde-les au − quand tu ne t'en sers pas.

Relie Q̄ à D et chaque impulsion d'horloge fait basculer Q. Cela divise l'horloge par 2, ou fait un interrupteur à poussoir marche-arrêt. C'est une puce CMOS qui fonctionne de 3 V à 15 V.
