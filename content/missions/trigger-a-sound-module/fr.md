## title

Déclencher un module sonore

## summary

Certains modules attendent un déclencheur. Un appui sur un bouton fait jouer une fois un module d’effets sonores ou une batterie.

## complete

Le module joue une fois quand tu appuies sur le bouton. Tant que le bouton est relevé, une résistance faible dans le module maintient TRIG à 0 V. Appuyer sur le bouton relie TRIG à +, qui passe donc au niveau haut, et le module démarre son son. Un carillon de porte, une batterie, un pad de grosse caisse ou un module laser fonctionnent tous de la même façon.

## step:add-module

Ajoute un **module sonore à déclenchement**. Un **Module effets sonores** est un bon début. Un **Carillon de porte**, un **Module batterie**, un **Pad de grosse caisse** ou un **Module son laser** convient aussi. Sa patte VCC va au fil rouge et sa patte GND au fil noir. Laisse pour l’instant sa patte TRIG dans une colonne à part.

## step:add-button

Ajoute un **bouton-poussoir** du fil rouge à la patte TRIG du module. Appuie sur **Lancer**, puis sélectionne le bouton et utilise **Maintenir appuyé**.

## hint:needs-module

Fais glisser un **module sonore à déclenchement** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:module-power

La patte VCC du module doit partager une colonne avec le fil rouge.

## hint:module-ground

La patte GND du module doit partager une colonne avec le fil noir.

## hint:needs-button

Fais glisser un **bouton-poussoir** du tiroir **Composants**.

## hint:trigger-low

Le déclencheur est encore au niveau bas. Maintiens le bouton avec **Maintenir appuyé** et vérifie qu’il relie + à la patte TRIG.

## deeper:edge-trigger

Ces modules démarrent sur le front montant, à l’instant où TRIG passe du niveau bas au niveau haut. Ensuite ils jouent jusqu’au bout, même si tu relâches tout de suite. La résistance faible à l’intérieur maintient TRIG à 0 V, donc l’entrée ne flotte jamais et le module ne joue jamais tout seul.
