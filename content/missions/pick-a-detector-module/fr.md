## title

Choisir un module détecteur

## summary

Un module de flamme, de ligne, d’obstacle IR ou reed tire sa broche OUT vers le bas quand il détecte quelque chose. Allume une LED avec lui.

## complete

Ton détecteur fonctionne. Le module garde OUT à l’état haut tant qu’il ne détecte rien, donc la LED n’a pas de courant. Quand il détecte quelque chose, il tire OUT vers le bas. Le courant peut alors circuler du fil rouge, à travers la résistance et la LED, vers le module. Un module capteur de flamme, un capteur de suivi de ligne, un capteur d’obstacle IR et un module interrupteur reed fonctionnent tous ainsi. Les modules de gaz, de chaleur, d’eau, de lumière et tactile fonctionnent à l’envers.

## step:add-module

Ajoute un **module détecteur**. Un **Module capteur de flamme** est un bon choix. Un **Capteur de suivi de ligne**, un **capteur d’obstacle IR** ou un **Module interrupteur reed** fonctionne pareil. Son VCC va près du fil rouge, son GND près du fil noir et son OUT près de la patte courte de la LED. Appuie sur **Lancer**. Il ne détecte rien, donc la LED reste sombre.

## step:sense-something

Sélectionne le module et baisse la **Distance de l’obstacle** à 10 cm, comme si une flamme était proche. Le module tire OUT vers le bas et la LED s’allume.

## tip:sense-something

Sélectionne le module, puis change son stimulus pendant que le circuit tourne. Pour un capteur de flamme, fais glisser **Distance de l’obstacle** vers le bas.

## hint:needs-module

Fais glisser un **module détecteur** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:vcc-not-to-plus

Le VCC du module doit partager une colonne avec le fil rouge.

## hint:gnd-not-to-minus

Le GND du module doit partager une colonne avec le fil noir.

## hint:out-not-to-led

Le OUT du module doit partager une colonne avec la patte courte de la LED.

## hint:led-dark

La LED est allumée, mais le module ne détecte rien. Vérifie que la patte courte de la LED est sur OUT, et non sur le fil noir.

## hint:led-lit-early

La LED est allumée, mais le module ne détecte rien. Vérifie que la patte courte de la LED est sur OUT, et non sur le fil noir.

## hint:led-lit

Le courant de la LED n’est pas encore bon.

## hint:senses-nothing

La LED est toujours sombre. Sélectionne le module et baisse la **Distance de l’obstacle** à 10 cm.

## deeper:open-collector-style

Chaque module a une petite résistance qui maintient OUT à l’état haut, et un interrupteur qui relie OUT à la masse quand il détecte quelque chose. La LED se place entre le fil rouge et OUT, donc elle ne s’allume que lorsque l’interrupteur tire OUT vers le bas. Les modules de gaz, de chaleur, d’eau, de lumière et tactile font l’inverse. Ils maintiennent OUT à l’état bas au repos et le poussent vers le haut quand ils détectent quelque chose. Pour eux, la LED se place entre OUT et le fil noir.
