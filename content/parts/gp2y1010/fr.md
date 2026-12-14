<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **GP2Y1010** est un capteur de poussière optique bon marché, dans une boîte noire traversée par un trou. À l'intérieur, une LED infrarouge éclaire à travers le trou et un capteur de lumière placé en biais capte la lumière que la poussière renvoie vers lui : plus il y a de poussière, plus la tension Vo est haute.

La LED doit clignoter : mets LED à l'état bas, attends 0,28 ms, lis Vo avec analogRead, puis remets LED à l'état haut, environ toutes les 10 ms. Vo vaut environ 0,9 V dans l'air propre et monte d'environ 0,5 V pour chaque 0,1 mg/m³ de poussière. Il a besoin d'une résistance de 150 Ω et d'un condensateur de 220 µF sur l'alimentation de sa LED (V-LED), que les cartes adaptatrices habituelles ont déjà.

Il convient aux alarmes de poussière et aux commandes de purificateur d'air.
