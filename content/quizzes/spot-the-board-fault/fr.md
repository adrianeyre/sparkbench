## title

Repère la panne de la carte

## summary

Chaque carte allume une LED depuis sa propre broche 3,3 V ou 5 V. Trouve ce qui ne va pas.

## question:uno-led-backwards

Une carte de type Uno alimente une LED depuis sa broche 5V. La LED reste éteinte. Pourquoi ?

## hint:uno-led-backwards

Regarde dans quel sens la LED est placée.

## explain:uno-led-backwards

Une LED ne laisse passer le courant que dans un sens. Sa patte longue (l’anode) doit être tournée vers la broche 5V. Retourne-la et elle s’allume.

## question:pico-w-loose-resistor

Une carte de type Pico W alimente une LED depuis sa broche 3V3. La LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:pico-w-loose-resistor

Regarde où vont les pattes de la résistance.

## explain:pico-w-loose-resistor

Une patte de la résistance est dans une colonne à elle seule, donc elle ne relie rien. Avec un trou dans la boucle, aucun courant ne passe. Enfonce la patte dans la même colonne que le fil de la broche 3V3.

## question:esp32-s3-tiny-resistor

Une carte de type ESP32-S3 alimente une LED verte depuis sa broche 3V3 à travers une toute petite résistance. Qu’est-ce qui tourne mal ?

## hint:esp32-s3-tiny-resistor

Quelle résistance la LED a-t-elle pour limiter son courant ?

## explain:esp32-s3-tiny-resistor

Une résistance de 1 Ω ne limite presque pas le courant. La LED en prend bien plus qu’elle ne peut supporter et elle grille. Quelques centaines d’ohms la protègent.

## question:nodemcu-led-short

Une carte de type NodeMCU alimente une LED depuis sa broche 3V3. La LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:nodemcu-led-short

Regarde les pattes de la LED.

## explain:nodemcu-led-short

La patte courte de la LED est dans une colonne à elle seule, donc elle ne relie rien et la boucle est coupée. Enfonce-la dans la même colonne que le fil GND de la carte.
