## title

Fais griller du pain

## summary

Utilise une coupure pour que le grille-pain s'éteigne une fois, quand le pain est grillé.

## complete

Tu as fabriqué un grille-pain. Il chauffe jusqu'à 150 °C, puis la coupure s'ouvre et reste ouverte, comme des tartines qui sautent. Ceci est une simulation. Ne travaille jamais sur une vraie installation électrique : c'est le travail d'un électricien qualifié.

## step:add-cut-out

Ajoute un **thermostat** sur le fil marron de phase. Mets son **Action** sur **Couper une fois** et sa **Température de consigne** à 150 °C.

## step:add-element

Ajoute une **résistance chauffante** entre la coupure et le neutre bleu. Mets sa **Température maximale** à 250 °C et son **Temps de chauffe** à 5 s. Appuie sur **Lancer** : elle chauffe, puis coupe.

## tip:add-cut-out

Ajoute un thermostat avec une borne sur le fil marron de phase, et mets son **Action** sur **Couper une fois**.

## tip:add-element

Ajoute une résistance chauffante. Sa phase va à la borne libre de la coupure, et son neutre au neutre bleu.

## hint:no-cut-out

Ajoute un thermostat avec une borne sur le fil marron de phase, et mets son **Action** sur **Couper une fois**.

## hint:not-150

Mets la **Température de consigne** du thermostat à 150 °C.

## hint:no-heater

Ajoute une résistance chauffante. Sa phase va à la borne libre de la coupure, et son neutre au neutre bleu.

## hint:never-hot

La résistance n'a jamais atteint 150 °C. Mets sa **Température maximale** à 250 °C et son **Temps de chauffe** à 5 s.

## hint:never-cut-out

La résistance est encore chaude. Le thermostat est-il réglé sur **Couper une fois**, entre la phase et la résistance ?

## deeper:latching

Une coupure se verrouille : une fois ouverte, elle reste ouverte jusqu'à ce qu'on la réarme. Dans un vrai grille-pain, rabaisser le levier la réarme. Ici, c'est en appuyant de nouveau sur **Lancer**.
