## title

Balayer un capteur de gestes

## summary

Un APDS-9960 voit une main passer devant lui. Une carte transforme chaque balayage en LED allumée.

## complete

Ton capteur de gestes fonctionne. L’APDS-9960 a quatre minuscules capteurs de lumière qui voient une main passer. La carte lui demande en I2C dans quel sens la main est allée, affiche la réponse et allume cette LED. Il fonctionne en 3,3 V, donc son VCC se relie à la broche 3V3 de la carte.

## step:add-sensor

Ajoute un **capteur de gestes APDS-9960**. Son VCC va à la broche **3V3** de la carte, **pas** à la broche 5V, qui pourrait l’abîmer. Son GND va près du fil noir, son SDA à **A4** et son SCL à **A5**.

## step:swipe-left

Appuie sur **Lancer**. Sélectionne le capteur et appuie sur **Balayer vers la gauche**. La carte affiche Left et la LED jaune s’allume.

## tip:swipe-left

Appuie sur **Lancer**, puis sélectionne le capteur et appuie sur **Balayer vers la gauche**.

## hint:needs-sensor

Fais glisser un **capteur de gestes APDS-9960** depuis le tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:vcc-not-to-3v3

Le VCC du capteur doit partager une colonne avec la broche **3V3** de la carte.

## hint:gnd-not-to-minus

Le GND du capteur doit partager une colonne avec le fil noir.

## hint:sda-not-on-a4

Le SDA du capteur doit partager une colonne avec la broche **A4** de la carte.

## hint:scl-not-on-a5

Le SCL du capteur doit partager une colonne avec la broche **A5** de la carte.

## hint:no-swipe

La carte n’a pas vu de balayage. Appuie sur **Lancer**, puis sur **Balayer vers la gauche**.

## hint:left-lit

Le courant de la LED jaune n’est pas encore bon.

## hint:no-swipe-seen

La LED jaune est éteinte. Appuie sur **Lancer**, sélectionne le capteur et appuie sur **Balayer vers la gauche**.

## deeper:more-than-gestures

L’APDS-9960 fait quatre métiers. Il lit les gestes, la proximité d’une main, la couleur devant lui et la lumière de la pièce. Chacun est un stimulus séparé sur le composant. Cette mission n’utilise que les gestes.
