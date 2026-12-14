## title

Tourner un bouton pour faire varier la lumière

## summary

Un encodeur rotatif tourne sans fin avec un clic à chaque cran. Une carte compte les clics et fait varier une LED.

## complete

Tu as tourné le bouton de trois crans et la carte a compté 3. Un encodeur rotatif envoie deux signaux d'impulsions, CLK et DT. L'ordre dans lequel ils changent dit à la carte dans quel sens tu as tourné, et chaque clic est un comptage.

## step:add-encoder

Une carte **microcontrôleur** avec une LED jaune est sur la plaque. Ajoute un **encodeur rotatif**. Relie ses broches CLK, DT et SW aux broches 2, 3 et 4 de la carte. Relie sa broche **+** à la broche 5V de la carte et sa broche GND au fil noir.

## step:turn-knob

Appuie sur **Lancer** et ouvre le **Moniteur série**. Tourne le bouton de trois crans. La carte affiche « Brightness: 3 » et la LED brille plus fort.

## tip:turn-knob

Appuie sur **Lancer**. Ouvre le **Moniteur série**. Tourne le bouton de trois crans.

## hint:needs-encoder

Fais glisser un **encodeur rotatif** du tiroir **Composants** sur l'**Établi**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:clk-not-on-pin

Le CLK de l'encodeur doit être relié à la broche 2 de la carte.

## hint:dt-not-on-pin

Le DT de l'encodeur doit être relié à la broche 3 de la carte.

## hint:sw-not-on-pin

Le SW de l'encodeur doit être relié à la broche 4 de la carte.

## hint:vcc-not-on-5v

La broche + de l'encodeur doit être reliée à la broche 5V de la carte.

## hint:gnd-not-to-minus

La broche GND de l'encodeur doit être reliée au fil noir.

## hint:turn-not-seen

La carte n'a pas compté trois clics. Appuie sur **Lancer**, puis sélectionne l'encodeur et tourne le bouton. Vérifie les cinq fils.

## deeper:quadrature

L'encodeur a deux interrupteurs à l'intérieur qui s'ouvrent et se ferment à un quart de tour d'écart. Tourne dans un sens et CLK change avant DT. Tourne dans l'autre et DT change en premier. La carte n'a qu'à voir lequel est arrivé d'abord. C'est ce qu'on appelle la **quadrature**. Contrairement à un potentiomètre, un encodeur n'a ni butée ni position fixe : il indique seulement de combien il a bougé.
