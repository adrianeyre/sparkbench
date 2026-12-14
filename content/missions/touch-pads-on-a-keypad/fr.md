## title

Zones tactiles sur un clavier

## summary

Un MPR121 détecte un doigt près de l’une des douze zones, sans aucune pièce mobile. Une carte liste les zones que tu touches.

## complete

Ton clavier tactile fonctionne. La puce MPR121 détecte le minuscule changement de chaque zone quand un doigt s’approche. La carte lui demande par I2C quelles zones sont touchées, affiche le numéro de chacune et allume la LED tant qu’une zone est touchée.

## step:add-led

Le **clavier tactile (MPR121)** est déjà sur l’Établi, relié à la carte : VCC à **3V3**, SDA à **A4** et SCL à **A5**. Ajoute une **LED** rouge et une résistance de 220 Ω pour montrer un toucher. La résistance va de la broche **D13** de la carte à la patte longue de la LED. La patte courte va près du fil noir.

## step:touch-a-pad

Appuie sur **Lancer**. Sélectionne le clavier et appuie sur **Zone tactile 5**. La carte affiche que la zone a été touchée, et la LED s’allume.

## tip:touch-a-pad

Appuie sur **Lancer**, puis sélectionne le clavier et appuie sur **Zone tactile 5**.

## hint:needs-led

Fais glisser une **LED** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:keypad-sda-not-on-a4

Le Fil SDA du clavier doit atteindre la broche **A4** de la carte. Il est déjà relié : ne le déplace pas.

## hint:led-not-on-d13

La résistance et la LED doivent former une chaîne de la broche **D13** de la carte au fil noir. La patte longue de la LED est tournée vers la résistance.

## hint:no-touch

La carte n’a vu aucun toucher. Appuie sur **Lancer**, puis appuie sur **Zone tactile 5**.

## hint:led-lit

Le courant de la LED n’est pas encore correct.

## hint:no-touch-seen

La LED est éteinte. Appuie sur **Lancer**, sélectionne le clavier et appuie sur **Zone tactile 5**.

## deeper:capacitive-touch

Un doigt près d’une zone lui ajoute un tout petit peu de capacité. Le MPR121 charge et décharge chaque zone plusieurs fois par seconde et remarque le changement. Il n’y a rien à enfoncer, et la zone peut se trouver derrière une fine couche de plastique.
