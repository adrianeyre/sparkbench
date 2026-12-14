## title

Une CTP coupe le courant

## summary

Une thermistance CTP fait le contraire d’une CTN : elle devient plus résistante quand elle chauffe. Utilise-la pour protéger une LED.

## complete

Ta protection fonctionne. Une CTP froide ne fait que 1 kΩ, donc la LED prend environ 5 mA. Quand la CTP chauffe jusqu’à 100 °C, sa résistance monte à plus de 5 kΩ et le courant tombe à environ 1 mA. C’est ainsi qu’une CTP protège un circuit : plus de chaleur donne moins de courant, donc elle refroidit à nouveau.

## step:add-ptc

Ajoute une **thermistance CTP**. Une patte va près du fil rouge et l’autre près de la résistance de 470 Ω. Appuie sur **Lancer**. Elle est froide, donc la LED brille.

## step:heat-it

Sélectionne la CTP et monte la **Température** à 100 °C. Sa résistance augmente, donc le courant de la LED tombe sous 2 mA.

## tip:heat-it

Sélectionne la thermistance CTP, puis fais glisser la **Température** vers le haut pendant que le Circuit tourne.

## hint:needs-ptc

Fais glisser une **thermistance CTP** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:ptc-not-in-loop

La CTP, la résistance et la LED doivent former une seule boucle du fil rouge au fil noir.

## hint:led-glow

Le courant de la LED n’est pas encore bon.

## hint:led-dim

La LED est faible ou éteinte. Vérifie que la CTP est dans la boucle et que ce n’est pas un Fil.

## hint:led-weak

Le courant de la LED n’est pas encore assez bas.

## hint:ptc-still-cool

Le courant est toujours élevé. Sélectionne la CTP et monte la **Température** à 100 °C.

## deeper:ptc-fuse

Beaucoup de composants CTP sont des fusibles réarmables. Trop de courant les chauffe, leur résistance saute, et le courant tombe à un filet. Quand le défaut disparaît et que le composant refroidit, il refonctionne. La CTP simulée ici passe de 1 kΩ à 25 °C à environ 5 kΩ à 100 °C.
