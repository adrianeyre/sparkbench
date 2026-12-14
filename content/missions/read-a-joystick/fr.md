## title

Lis un joystick

## summary

Un joystick à pouce, c'est deux potentiomètres et un bouton. Une carte lit où se trouve le manche.

## complete

La carte a lu ton manche. Au repos, chaque axe est près du milieu, vers 512. Poussé à fond d'un côté, il lit environ 1023. Le manche, ce sont deux potentiomètres, un pour gauche et droite et un pour haut et bas. Appuyer sur le manche est un bouton.

## step:add-stick

Une carte **microcontrôleur** avec une LED rouge et une LED verte est sur la plaque. Ajoute un **joystick**. Relie ses broches VRx et VRy aux broches A0 et A1 de la carte, et sa broche SW à la broche 2. Relie sa broche **+5V** à la broche 5V de la carte, et sa broche GND au fil noir.

## step:press-stick

Appuie sur **Lancer** et ouvre le **Moniteur série**. La carte affiche X et Y, tous deux près de 512. Sélectionne le joystick et utilise **Maintenir appuyé**. La carte ajoute le mot « pressed ».

## tip:press-stick

Appuie sur **Lancer**. Ouvre le **Moniteur série**. Appuie sur le manche.

## hint:needs-stick

Fais glisser un **joystick** du tiroir **Composants** vers l'établi.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:vrx-not-on-a0

VRx du joystick doit être relié à la broche A0 de la carte.

## hint:vry-not-on-a1

VRy du joystick doit être relié à la broche A1 de la carte.

## hint:sw-not-on-pin

SW du joystick doit être relié à la broche 2 de la carte.

## hint:vcc-not-on-5v

La broche +5V du joystick doit être reliée à la broche 5V de la carte.

## hint:gnd-not-to-minus

La broche GND du joystick doit être reliée au fil noir.

## hint:press-not-seen

La carte n'a pas vu l'appui. Appuie sur **Lancer**, puis sélectionne le joystick et utilise **Maintenir appuyé**. Vérifie les cinq fils.

## deeper:two-pots

Chaque axe est un potentiomètre de 10 kΩ avec le manche sur son curseur. Au centre, le curseur est à la moitié de la tension d'alimentation, donc la carte lit environ 512 sur 1023. Pousse le manche d'un côté et la tension monte. Pousse-le de l'autre et elle descend.
