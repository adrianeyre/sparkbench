## title

Une référence Zener

## summary

Une diode Zener maintient une tension stable. Chaque Zener a sa propre valeur, comme 3,3 V, 5,1 V ou 12 V.

## complete

La Zener a gardé une tension stable à ses bornes, et la résistance a pris le reste des 18 V. Chaque Zener tient son propre chiffre : une de 3,3 V tient environ 3,3 V, une de 12 V environ 12 V. Une diode TVS est une Zener robuste qui protège un circuit des pics de tension.

## step:add-zener

L'alimentation est une **alimentation continue** réglée sur 18 V. Une résistance de 470 Ω mène à une colonne vide. Ajoute une **diode Zener** de cette colonne vers −, à l'envers : sa bague va vers la résistance. Une **Zener de 5,1 V** est un bon début. Une Zener de **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V** ou une **diode TVS** convient aussi. Appuie sur **Lancer**.

## step:add-led

Ajoute la **LED** après la résistance de 1 kΩ. Sa patte longue va près de la résistance. Appuie sur **Lancer**. La LED brille grâce à la tension stable que fait la Zener.

## hint:needs-zener

Fais glisser une diode Zener du tiroir **Composants** vers la plaque.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:zener-not-to-minus

L'extrémité lisse de la Zener (l'anode) doit être reliée au rail −.

## hint:zener-not-to-resistor

La bague de la Zener (la cathode) doit partager une colonne avec la résistance de 470 Ω.

## hint:zener-current

Le courant de la Zener n'est pas encore bon.

## hint:zener-not-holding

La Zener ne conduit pas en inverse. Sa bague doit être tournée vers la résistance, et l'alimentation doit être à 18 V.

## hint:zener-voltage

La tension de la Zener n'est pas encore bonne.

## hint:zener-high

La tension est trop haute. La Zener est-elle dans le bon sens ?

## hint:needs-led

Fais glisser une LED du tiroir **Composants** vers la plaque.

## hint:led-not-in-place

La LED va de la résistance de 1 kΩ à −, avec sa patte longue près de la résistance.

## hint:led-current

Le courant de la LED n'est pas encore bon.

## hint:led-dark

La LED est éteinte. Est-elle dans le bon sens ?

## hint:supply-not-18

Sélectionne l'alimentation et règle sa **Tension** sur 18 V.

## deeper:zener-share

À l'envers, une Zener se comporte comme n'importe quelle diode : elle conduit vers 0,7 V. Dans le bon sens, elle bloque jusqu'à ce que la tension à ses bornes atteigne sa valeur nominale, puis elle conduit fort et garde cette tension. La résistance prend la différence : pour une Zener de 5,1 V sur 18 V, la résistance de 470 Ω a 12,9 V à ses bornes, donc environ 27 mA passent.
