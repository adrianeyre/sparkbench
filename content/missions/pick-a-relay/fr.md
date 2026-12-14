## title

Choisir un relais

## summary

Un relais est un interrupteur actionné par un aimant. Sa bobine a besoin de la bonne tension: 3, 5, 12 ou 24 V.

## complete

La bobine a fait basculer le relais, et les contacts ont allumé la LED. Un relais de 3 V, 5 V, 12 V ou 24 V fonctionne, mais chacun a besoin d’une alimentation qui correspond à sa bobine. La bobine et les contacts ne sont pas reliés, donc un petit circuit peut en commander un autre.

## step:add-relay

Une LED verte avec une résistance de 1 kΩ est sur la carte. Ajoute un **relais**. Sa broche **C1** va près du fil rouge et sa broche **C2** près du fil noir. Sa broche **COM** va près du fil rouge, et sa broche **NO** à la résistance. Utilise le **relais 12 V**, ou un autre: **3 V**, **5 V** ou **24 V**.

## step:match-coil

Sélectionne l’**Alimentation continue** et règle sa **Tension** pour qu’elle corresponde à la bobine du relais: 12 V pour le relais 12 V. Appuie sur **Lancer**. Le relais bascule et la LED s’allume.

## tip:match-coil

Sélectionne l’**Alimentation continue** et règle sa **Tension** pour qu’elle corresponde à la bobine du relais. Appuie sur **Lancer**.

## hint:needs-relay

Fais glisser un relais du tiroir **Composants** sur la carte.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:coil1-not-to-plus

La broche C1 du relais doit partager une colonne avec le fil rouge.

## hint:coil2-not-to-minus

La broche C2 du relais doit partager une colonne avec le fil noir.

## hint:com-not-to-plus

La broche COM du relais doit partager une colonne avec le fil rouge.

## hint:no-not-to-lamp

La broche NO du relais doit partager une colonne avec la patte libre de la résistance.

## hint:coil-current

Le courant de la bobine n’est pas encore bon.

## hint:coil-weak

Presque aucun courant ne traverse la bobine. La bobine est-elle entre les fils rouge et noir?

## hint:lamp-current

Le courant de la LED n’est pas encore bon.

## hint:lamp-dark

La LED est sombre, donc le relais n’a pas basculé. Règle la tension de l’**Alimentation continue** pour qu’elle corresponde à la bobine du relais.

## deeper:coil-voltages

La bobine d’un relais se comporte comme une résistance. Une bobine de relais 5 V fait environ 70 Ω, donc elle prend environ 70 mA sous 5 V. Une bobine 12 V fait environ 400 Ω et prend 30 mA. Une bobine 24 V fait environ 1600 Ω et prend 15 mA. Un relais a besoin d’environ les trois quarts de la tension de sa bobine pour s’enclencher, et lâche vers un dixième.
