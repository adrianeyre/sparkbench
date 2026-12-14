## title

Mesurer la lumière UV

## summary

Un VEML6070 mesure la lumière ultraviolette, celle qui brûle la peau. Une carte la lit en I2C.

## complete

Ton appareil de mesure UV fonctionne. Le VEML6070 envoie un nombre à la carte en I2C. Plus l’indice UV est grand, plus le nombre est grand. Le module n’a pas de résistances de rappel à lui, donc deux résistances de 4,7 kΩ maintiennent SDA et SCL au niveau haut.

## step:add-uv

Ajoute un **Capteur UV (VEML6070)**. Son VIN va à la broche **5V** de la carte et son GND près du fil noir. Son SDA va à **A4** et son SCL à **A5**, près des deux résistances de 4,7 kΩ.

## step:read-uv

Appuie sur **Lancer** et ouvre le **Moniteur série**. La carte affiche le niveau de lumière UV. Puis sélectionne le capteur et monte l’**Indice UV** à 11. Le niveau grimpe.

## tip:read-uv

Appuie sur **Lancer**, puis sélectionne le capteur et monte l’**Indice UV**.

## hint:needs-uv

Fais glisser un **Capteur UV (VEML6070)** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:vin-not-to-5v

Le VIN du capteur doit partager une colonne avec la broche **5V** de la carte.

## hint:gnd-not-to-minus

Le GND du capteur doit partager une colonne avec le fil noir.

## hint:sda-not-on-a4

Le SDA du capteur doit partager une colonne avec la broche **A4** de la carte.

## hint:scl-not-on-a5

Le SCL du capteur doit partager une colonne avec la broche **A5** de la carte.

## hint:no-reading

La carte n’a affiché aucune mesure UV. Appuie sur **Lancer** et vérifie les fils du capteur.

## hint:uv-not-raised

Le niveau n’a pas grimpé. Sélectionne le capteur et monte l’**Indice UV** à 11 pendant que le circuit fonctionne.

## deeper:uv-index

L’indice UV va de 0 à 11 ou plus. Jusqu’à 2, c’est faible. De 3 à 5, c’est modéré : mets de la crème solaire. De 8 à 10, c’est très élevé. Le capteur ne voit que la lumière UV, donc une vitre qui bloque les UV lui cache le soleil.
