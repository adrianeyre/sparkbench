## title

Faire clignoter une LED sur un Pico W

## summary

Une carte type Pico W a du Wi-Fi, et sa propre petite LED est reliée à la puce Wi-Fi. Branche une deuxième LED sur la broche GP15 et regarde les deux se relayer.

## complete

Les deux LED se relayent. Le Programme du Pico W met sa propre LED et la broche GP15 dans des états opposés toutes les demi-secondes. La LED intégrée n'a pas de numéro de broche : elle est sur la puce Wi-Fi, donc MicroPython l'appelle Pin("LED"). Ta LED a besoin d'une résistance, car une broche ne peut pas limiter son propre courant.

## step:add-led

La **carte type Pico W** est sur l'**Établi** avec son Programme chargé. Sélectionne-la et lis le Programme. Ajoute une **résistance** de la broche **GP15** à la patte longue (l'anode) d'une **LED**. Mets la patte courte de la LED dans la colonne de la broche **GND** de la carte. Appuie sur **Indice** pour voir où ils vont.

## step:run

Appuie sur **Lancer**. Regarde ta LED et la petite sur la carte. Elles se relayent.

## tip:run

Appuie sur **Lancer** et regarde les deux LED se relayer.

## hint:needs-led

Fais glisser une **LED** du tiroir **Composants**.

## hint:needs-resistor

Fais glisser une **résistance** du tiroir **Composants**.

## hint:led-not-wired

La résistance et la LED doivent former un seul chemin de la broche **GP15** de la carte à sa broche **GND**. La patte longue de la LED (l'anode) doit faire face à la résistance.

## hint:led-dark

Appuie sur **Lancer** et attends une seconde. La LED brille tant que la carte maintient GP15 au niveau haut.

## deeper:why-resistor

Une broche de la carte donne 3,3 V. Une LED rouge chute d'environ 2 V, donc la résistance prend le reste :

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

C'est assez lumineux et sans danger. Une broche ne peut pas donner beaucoup plus de 12 mA, donc la résistance protège aussi la carte.
