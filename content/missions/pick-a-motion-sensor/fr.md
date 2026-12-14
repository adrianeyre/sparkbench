## title

Choisis un détecteur de mouvement

## summary

Un PIR ou un mini PIR lève sa sortie quand quelque chose de chaud bouge tout près. Allume une LED avec lui.

## complete

Ta lumière à détection fonctionne. Quand rien ne bouge, la broche OUT du module reste basse. Quand quelqu’un arrive à portée, OUT passe à l’état haut et la LED s’allume. Un PIR détecte la chaleur d’un corps qui bouge.

## step:add-module

Ajoute un module **détecteur de mouvement**. Le **Détecteur de mouvement PIR** ou le **Mini détecteur PIR** conviennent. Son VCC va du côté du fil rouge, son GND du côté du fil noir et son OUT du côté de la résistance de 330 Ω. Appuie sur **Lancer**. Personne n’est près, donc la LED reste éteinte.

## step:someone-comes

Sélectionne le module et baisse la **Distance de l’obstacle** à 100 cm, comme si quelqu’un s’approchait. La LED s’allume.

## tip:someone-comes

Sélectionne le module, puis fais glisser la **Distance de l’obstacle** vers le bas pendant que le Circuit fonctionne.

## hint:needs-module

Fais glisser un module **détecteur de mouvement** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:vcc-not-to-plus

Le VCC du module doit partager une colonne avec le fil rouge.

## hint:gnd-not-to-minus

Le GND du module doit partager une colonne avec le fil noir.

## hint:out-not-to-led

Le OUT du module doit partager une colonne avec la résistance de 330 Ω.

## hint:led-dark

La LED est allumée, mais personne n’est près. Vérifie que OUT n’est pas relié au fil rouge.

## hint:led-lit-early

La LED est allumée, mais personne n’est près. Vérifie que OUT n’est pas relié au fil rouge.

## hint:led-lit

Le courant des LED n'est pas encore bon.

## hint:nobody-near

La LED est encore éteinte. Sélectionne le module et baisse la **Distance de l’obstacle** à 100 cm.

## deeper:three-kinds

Un capteur PIR (infrarouge passif) guette un corps chaud qui bouge dans son champ de vision. Le mini PIR fait pareil dans un boîtier plus petit. Le module radar RCWL-0516 est différent : il envoie des ondes radio et écoute le mouvement dans ce qui revient. Il voit donc à travers les cloisons fines et le plastique, ce qu’un PIR ne peut pas faire.
