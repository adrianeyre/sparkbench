<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **shield LCD clavier** est un shield avec un écran LCD de 16x2 caractères et cinq boutons : SELECT, LEFT, UP, DOWN et RIGHT. Il s'empile sur une carte de type Uno ou Mega, donc tu obtiens un écran et un clavier de menu sans aucun câblage.

L'écran LCD utilise les broches 8 (RS), 9 (E) et 4 à 7 (D4 à D7), donc en C tu écris `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Un petit potentiomètre d'ajustement règle le contraste.

Les cinq boutons partagent une seule broche, A0. Chaque bouton relie A0 à la masse à un endroit différent d'une chaîne de résistances (une échelle de résistances), donc chacun donne une tension différente. `analogRead(A0)` donne environ 0 pour RIGHT, 145 pour UP, 329 pour DOWN, 505 pour LEFT, 741 pour SELECT et 1023 pour aucun. Ton programme vérifie dans quelle plage tombe le nombre.
