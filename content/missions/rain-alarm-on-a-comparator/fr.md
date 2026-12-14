## title

Alarme de pluie avec un comparateur

## summary

Un comparateur surveille un capteur de pluie et allume une LED quand le capteur est mouillé. Deux puces peuvent faire ce travail.

## complete

Ton alarme de pluie fonctionne. Le comparateur demande seulement quelle entrée est la plus haute. Quand le capteur mouillé monte l’entrée − au-dessus de la référence de 4,5 V, la sortie est tirée vers le bas et la LED s’allume. Un LM393 ou un LM2903 ferait ce travail.

## step:add-comparator

Une référence de 4,5 V et un capteur de pluie sont prêts. Ajoute un **double comparateur**. Un **LM393** est un bon début. Un **LM2903** convient aussi. Sa broche d’alimentation (**vcc**) va au fil rouge et sa broche **gnd** au fil noir. Son entrée + va près de la référence. Son entrée − va près du capteur de pluie.

## step:add-led

Ajoute une **LED** de la résistance de 1 kΩ à la sortie du comparateur. Sa patte longue est tournée vers la résistance. Appuie sur **Lancer**. Il fait sec, donc la LED est éteinte. Sélectionne le capteur de pluie et fais glisser l’**Humidité** jusqu’à 80.

## hint:needs-comparator

Fais glisser un double comparateur du tiroir **Composants**. Un LM393 est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:no-power

La broche **vcc** du comparateur doit partager une colonne avec le fil rouge. Sa broche **gnd** va au fil noir.

## hint:minus-not-on-sensor

L’entrée − du comparateur doit partager une colonne avec la patte du bas du capteur de pluie, là où va la résistance de 10 kΩ.

## hint:reference-wrong

L’entrée + devrait être à environ 4,5 V. Vérifie qu’elle partage une colonne avec les deux résistances de 10 kΩ qui font la référence.

## hint:led-not-to-output

La résistance et la LED doivent former une chaîne du fil rouge à la sortie du comparateur, avec la patte courte de la LED à la sortie.

## hint:led-current

La LED ne fait pas encore ce qu’elle devrait.

## hint:still-dry

La LED est éteinte. Mouille le capteur : sélectionne-le et monte l’**Humidité** pendant que le Circuit tourne.

## deeper:open-collector

Ces comparateurs ont une sortie à collecteur ouvert. Elle ne peut que tirer vers le bas. Quand − est plus haute que +, elle relie la sortie à 0 V et la LED s’allume. Sinon elle lâche et la LED n’a plus de chemin. Au sec, le capteur fait environ 40 kΩ et − est près de 1,8 V. À 80 % d’humidité, il tombe à environ 4 kΩ et − monte à environ 6,4 V.
