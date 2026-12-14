## title

Un écran de téléphone des années 90

## summary

L’écran Nokia 5110 est minuscule, gris et très bon marché. Il fonctionne en 3,3 V, alors alimente-le depuis la broche 3,3 V de la carte et affiche un titre.

## complete

Le vieil écran de téléphone fonctionne. Il a 84 points en largeur et 48 en hauteur, et ne fonctionne qu’en 3,3 V. Sa broche de rétroéclairage est une LED, donc elle partage les mêmes 3,3 V.

## step:add-power

La carte a un Programme en **C** qui écrit un titre. Sélectionne la carte pour le lire.

Ajoute l’écran **Nokia 5110**. Relie **GND** à **GND**. Relie **VCC** et **LIGHT** à la broche **3V3** de la carte, pas à **5V**. Puis les cinq fils de signal. **SCK** va à **D13** et **MOSI** à **D11**. **CS** va à **D4**, **DC** à **D5** et **RES** à **D3**.

## step:run-it

Appuie sur **Lancer**. Le titre apparaît, avec un trait dessous.

## tip:run-it

Appuie sur **Lancer** et regarde l’écran.

## hint:needs-screen

Fais glisser un écran **Nokia 5110** du tiroir **Composants**.

## hint:screen-not-powered

L’écran a besoin de **GND** sur **GND**, et de **VCC** et **LIGHT** tous les deux sur **3V3**.

## hint:screen-not-wired

Vérifie les cinq fils de signal : **SCK** à **D13**, **MOSI** à **D11**, **CS** à **D4**, **DC** à **D5** et **RES** à **D3**.

## hint:screen-blank

L’écran n’affiche pas encore de titre. Il lui faut du **3V3**, pas du **5V**, alors vérifie ses fils d’alimentation. Puis appuie sur **Lancer**.

## deeper:voltage

La puce 5110 est faite pour 3,3 V. En 5 V, elle peut être abîmée. Cette carte donne aussi 5 V sur ses broches de signal, ce que les vrais bricoleurs règlent avec des résistances qui réduisent le signal. Le simulateur est plus gentil que la réalité.
