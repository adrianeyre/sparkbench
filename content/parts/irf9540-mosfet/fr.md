<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**IRF9540** est un MOSFET canal P. Il marche à l'inverse d'un MOSFET canal N. Il conduit quand sa grille est tirée bien en dessous de sa source. Il commute donc le côté + d'une charge, ce qu'on appelle une commutation côté haut.

Il se présente dans un boîtier TO-220 avec une languette métallique. Inscriptions vers toi et pattes vers le bas, les pattes sont la grille, le drain et la source. La languette métallique est reliée au drain.

Relie la source au + et la charge entre le drain et la masse. Une résistance entre la grille et la source le garde bloqué. Tire la grille environ 10 V plus bas pour le faire conduire.

Une broche de carte ne peut pas le faire toute seule quand l'alimentation est plus haute que la tension de la carte. Utilise un petit MOSFET canal N ou un transistor NPN pour tirer la grille vers le bas.
