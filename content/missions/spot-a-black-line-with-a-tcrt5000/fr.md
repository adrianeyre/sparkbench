## title

Repère une ligne noire avec un TCRT5000

## summary

Un TCRT5000 envoie de l’infrarouge vers le sol et surveille ce qui rebondit. Une ligne noire en renvoie moins.

## complete

Ton détecteur de ligne fonctionne. Le TCRT5000 a une LED infrarouge et un phototransistor côte à côte. Un sol blanc renvoie beaucoup de lumière, donc le phototransistor conduit et la LED reste éteinte. Une ligne noire en renvoie peu, le phototransistor se bloque, et le transistor NPN allume la LED.

## step:add-sensor

Ajoute un **capteur réflectif TCRT5000**. Sa patte A va à la résistance de 220 Ω et sa patte K près du fil noir. Sa patte C va à la résistance de rappel de 10 kΩ et sa patte E près du fil noir. Appuie sur **Lancer**. Le sol est blanc, donc la LED reste éteinte.

## step:cross-the-line

Sélectionne le capteur et fais glisser la **Surface en dessous** vers le bas jusqu’à 5, presque noir. Peu de lumière rebondit, et la LED s’allume.

## tip:cross-the-line

Sélectionne le capteur, puis fais glisser la **Surface en dessous** vers le bas pendant que le Circuit tourne.

## hint:needs-sensor

Fais glisser un **capteur réflectif TCRT5000** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:k-not-to-minus

La patte K du capteur doit partager une colonne avec le fil noir.

## hint:e-not-to-minus

La patte E du capteur doit partager une colonne avec le fil noir.

## hint:sensor-not-in-loop

Les pattes du capteur doivent rejoindre les résistances : A va à la résistance de 220 Ω et C à celle de 10 kΩ.

## hint:led-dark

La LED est allumée, mais le sol est blanc. Vérifie les pattes du capteur.

## hint:led-lit-early

La LED est allumée, mais le sol est blanc. Vérifie les pattes du capteur.

## hint:led-lit

Le courant de la LED n’est pas encore bon.

## hint:surface-still-white

La LED est toujours éteinte. Sélectionne le capteur et fais glisser la **Surface en dessous** vers le noir.

## deeper:distance-matters

Le capteur fonctionne mieux à environ 2 ou 3 mm de la surface. Si tu le lèves plus haut, moins de lumière revient, même d’une feuille blanche. C’est pourquoi les robots suiveurs de ligne fixent leurs capteurs bas, juste au-dessus du sol.
