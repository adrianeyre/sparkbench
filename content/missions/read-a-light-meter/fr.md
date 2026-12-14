## title

Lis un luxmètre

## summary

Un luxmètre BH1750 dit à une carte quelle est la luminosité, en lux, avec deux fils. Fabrique une veilleuse avec.

## complete

Ton luxmètre fonctionne. Le BH1750 mesure la lumière et envoie un nombre à la carte par I2C, avec les broches SDA et SCL. La carte affiche les lux. Quand la lumière tombe sous 50 lx, le Programme de la carte allume la LED, comme une veilleuse.

## step:add-meter

Ajoute un luxmètre **BH1750**. Sa broche VCC va à la broche **5V** de la carte et sa broche GND près du fil noir. Son SDA va à **A4** de la carte et son SCL à **A5**. La carte exécute déjà son Programme.

## step:read-light

Appuie sur **Lancer**. La carte affiche le niveau de lumière. Puis sélectionne le luxmètre et baisse le **Niveau de lumière** à 20 lx. La LED s’allume.

## tip:read-light

Appuie sur **Lancer**, puis sélectionne le luxmètre et fais glisser le **Niveau de lumière** vers le bas.

## hint:needs-meter

Fais glisser un **BH1750** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:vcc-not-to-5v

Le VCC du luxmètre doit partager une colonne avec la broche **5V** de la carte.

## hint:gnd-not-to-minus

Le GND du luxmètre doit partager une colonne avec le fil noir.

## hint:sda-not-on-a4

Le SDA du luxmètre doit partager une colonne avec la broche **A4** de la carte.

## hint:scl-not-on-a5

Le SCL du luxmètre doit partager une colonne avec la broche **A5** de la carte.

## hint:no-reading

La carte n’a affiché aucune mesure de lumière. Appuie sur **Lancer** et vérifie les quatre fils du luxmètre.

## hint:led-lit

Le courant de la LED n’est pas encore correct.

## hint:light-still-bright

La LED est éteinte. Sélectionne le luxmètre et baisse le **Niveau de lumière** sous 50 lx pendant que le Circuit tourne.

## deeper:lux-scale

Le lux mesure la quantité de lumière qui tombe sur une surface. Une pièce sombre fait environ 1 lx, un salon environ 100 lx, un bureau environ 500 lx et un grand soleil plus de 50 000 lx. Une LDR ne donne qu’une résistance qui change, mais le BH1750 donne un nombre en vraies unités, calculé dans la puce.
