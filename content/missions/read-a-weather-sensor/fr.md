## title

Lire un capteur météo

## summary

Un DHT11 ou DHT22 mesure la température et l’humidité et les envoie à une carte sur un seul fil.

## complete

Ton capteur météo fonctionne. Le DHT envoie à la carte une courte rafale d’impulsions sur son fil DATA, qui contient la température et l’humidité. La carte les affiche toutes les deux secondes. Quand la température dépasse 28 °C, le programme allume la LED. Un DHT22 est plus précis qu’un DHT11.

## step:add-sensor

Ajoute un capteur **DHT22**. Un **DHT11** fait le même travail. Son VCC va à la broche **5V** de la carte et son GND près du fil noir. Son DATA va à la broche **D2** de la carte.

## step:warm-the-air

Appuie sur **Lancer** et ouvre le **Moniteur série**. La carte affiche la température et l’humidité. Sélectionne le capteur et monte la **Température** à 30 °C. La LED s’allume.

## tip:warm-the-air

Appuie sur **Lancer**, puis sélectionne le capteur et monte la **Température**.

## hint:needs-sensor

Fais glisser un **DHT22** ou un **DHT11** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:vcc-not-to-5v

Le VCC du capteur doit partager une colonne avec la broche **5V** de la carte.

## hint:gnd-not-to-minus

Le GND du capteur doit partager une colonne avec le fil noir.

## hint:data-not-on-d2

Le DATA du capteur doit partager une colonne avec la broche **D2** de la carte.

## hint:no-reading

La carte n’a affiché aucune mesure. Appuie sur **Lancer**, attends quelques secondes et vérifie les trois fils.

## hint:led-lit

Le courant de la LED n’est pas encore bon.

## hint:air-still-cool

La LED est éteinte. Sélectionne le capteur et monte la **Température** au-dessus de 28 °C pendant que le circuit fonctionne.

## deeper:dht11-or-dht22

Le DHT11 donne des degrés entiers, de 0 à 50 °C, et une humidité de 20 à 90 %. Le DHT22 donne des dixièmes de degré, de −40 à 80 °C, et une humidité de 0 à 100 %. Les deux ont besoin de deux secondes entre les mesures. Leurs programmes utilisent la même bibliothèque, mais tu lui dis lequel tu as.
