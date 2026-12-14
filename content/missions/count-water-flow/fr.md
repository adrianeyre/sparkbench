## title

Compter le débit d’eau

## summary

La petite roue d’un capteur de débit d’eau fait une impulsion à chaque tour. Une carte compte les impulsions pour trouver le débit.

## complete

Ton débitmètre fonctionne. L’eau fait tourner une roue dans le YF-S201, et un capteur à l’intérieur fait une impulsion à chaque tour. La carte compte les impulsions avec une interruption sur la broche 2. Cela fait 7,5 impulsions par seconde pour chaque litre par minute, donc la carte divise pour afficher le débit.

## step:add-led

Le **débitmètre d’eau (YF-S201)** est déjà sur l’Établi, relié à la carte : OUT à **D2**. Ajoute une **LED** rouge et une résistance de 220 Ω pour montrer que l’eau coule. La résistance va de la broche **D13** de la carte à la patte longue de la LED. La patte courte va du côté du fil noir.

## step:turn-on-the-tap

Appuie sur **Lancer** et ouvre le **Moniteur série**. Sélectionne le capteur et monte le **Débit d’eau** à 6 L/min. La carte affiche le débit et la LED s’allume tant que l’eau coule.

## tip:turn-on-the-tap

Appuie sur **Lancer**, puis sélectionne le capteur et monte le **Débit d’eau**.

## hint:needs-led

Fais glisser une **LED** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:out-not-on-d2

Le fil OUT du capteur doit atteindre la broche **D2** de la carte. Il est déjà relié : ne le déplace pas.

## hint:led-not-on-d13

La résistance et la LED doivent former une chaîne de la broche **D13** de la carte au fil noir. La patte longue de la LED regarde vers la résistance.

## hint:no-flow

La carte n’a pas encore compté 6 L/min. Appuie sur **Lancer** et attends quelques secondes.

## hint:led-lit

Le courant des LED n'est pas encore bon.

## hint:tap-closed

La LED est éteinte. Sélectionne le capteur et monte le **Débit d’eau** pendant que le Circuit fonctionne.

## deeper:hall-wheel

Un aimant est fixé sur la roue à l’intérieur du capteur. Une puce à effet Hall le sent passer une fois par tour et fait une impulsion. Compter des impulsions est un travail pour une interruption : la carte arrête un instant ce qu’elle fait pour en ajouter une.
