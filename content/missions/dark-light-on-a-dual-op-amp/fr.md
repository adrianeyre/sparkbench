## title

Une lumière de nuit avec un double ampli-op

## summary

N’importe quel double ampli-op peut faire office de comparateur. Utilises-en un pour allumer une LED quand un capteur de lumière voit l’obscurité.

## complete

Ta lumière de nuit fonctionne. L’ampli-op n’a pas de contre-réaction, donc il se contente de demander quelle entrée est la plus haute. Quand le côté du capteur de lumière dépasse celui du bouton, la sortie passe au niveau haut et la LED s’allume. Un LM358, TL072, NE5532, MCP6002 ou LM2904 ferait ce travail.

## step:add-op-amp

Cette carte fonctionne sur 5 V. Ajoute un **double ampli-op**. Un **LM358** est un bon début. Un **TL072**, **NE5532**, **MCP6002** ou **LM2904** convient aussi. Compte les broches à partir de l’encoche : la broche 8 va au fil rouge et la broche 4 au fil noir. La broche 3 (+) va près du capteur de lumière. La broche 2 (−) va près de la patte du milieu du bouton. Appuie sur **Lancer**.

## step:add-led

Ajoute une **LED** de la résistance de 330 Ω au fil noir. Sa patte longue est tournée vers la résistance. Appuie sur **Lancer**. La pièce est lumineuse, donc la LED est éteinte. Sélectionne le capteur de lumière et fais descendre le **Niveau de lumière** à 1 lux.

## hint:needs-op-amp

Fais glisser un double ampli-op du tiroir **Composants**. Un LM358 est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:no-power

La broche 8 doit partager une colonne avec le fil rouge. La broche 4 doit partager une colonne avec le fil noir.

## hint:plus-not-on-sensor

La broche 3 (l’entrée + du premier ampli-op) doit partager une colonne avec le capteur de lumière.

## hint:minus-not-on-knob

La broche 2 (l’entrée − du premier ampli-op) doit partager une colonne avec la patte du milieu du bouton.

## hint:led-not-on-output

La résistance et la LED doivent former une chaîne de la broche 1, la sortie, jusqu’au fil noir. La patte longue de la LED est tournée vers la résistance.

## hint:led-current

La LED ne fait pas encore ce qu’elle devrait.

## hint:still-bright

La LED est éteinte. Fais le noir : sélectionne le capteur de lumière et baisse le **Niveau de lumière** pendant que le circuit fonctionne.

## deeper:low-supply

Tous les doubles ampli-op ici ont les mêmes huit pattes, donc ils s’échangent librement. Vérifie quand même l’alimentation. Le MCP6002 est un composant de 5,5 V. Il serait abîmé par 9 V. C’est pourquoi cette carte fonctionne sur 5 V, que tous acceptent. Le MCP6002 peut aussi faire osciller sa sortie presque jusqu’à chaque rail. Un LM358 ou un LM2904 s’arrête à environ 1,5 V sous l’alimentation.
