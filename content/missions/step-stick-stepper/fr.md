## title

Faire avancer un NEMA 17 pas à pas

## summary

Un pilote step-stick transforme deux signaux simples, STEP et DIR, en courants de bobine dont un moteur pas à pas NEMA 17 a besoin.

## complete

Ton NEMA 17 tourne de deux tours dans un sens, puis de deux tours en arrière, en accélérant et en ralentissant. Chaque impulsion sur STEP est un pas. DIR dit dans quel sens. Les pilotes A4988 et DRV8825 s’appellent des step-sticks, et ils font le même travail. La carte n’a jamais à commuter elle-même le gros courant de bobine.

## step:add-driver

Ajoute un **pilote step-stick**. Un **A4988** est un bon début ; un **DRV8825** conviendrait aussi. Ses broches STEP et DIR vont aux broches 3 et 4 de la carte. Sa broche VMOT va du côté du fil rouge et sa broche GND du côté du fil noir. Sur un A4988, relie RST et SLP, et mets VDD du côté du 5 V de la carte.

## step:add-motor

Ajoute un **Moteur pas à pas NEMA 17**. Ses quatre fils vont aux broches de bobine du pilote : 1A et 1B pour la première bobine, 2A et 2B pour la seconde. Appuie sur **Lancer** : le moteur fait deux tours, puis deux tours en arrière.

## hint:needs-driver

Fais glisser un **pilote step-stick**, comme un A4988, du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:step-not-on-pin

Le STEP du pilote doit partager une colonne avec la broche 3 de la carte.

## hint:dir-not-on-pin

Le DIR du pilote doit partager une colonne avec la broche 4 de la carte.

## hint:vmot-not-to-plus

Le VMOT du pilote doit partager une colonne avec le fil rouge.

## hint:gnd-not-to-minus

Le GND du pilote doit partager une colonne avec le fil noir.

## hint:needs-motor

Fais glisser un **Moteur pas à pas NEMA 17** du tiroir **Composants**.

## hint:motor-current

Le moteur ne reçoit pas encore le bon courant.

## hint:motor-still

Aucun courant n’arrive aux bobines du moteur. Vérifie que ses fils rejoignent 1A, 1B, 2A et 2B, et que le pilote est alimenté.

## hint:program-silent

Le Programme n’a pas fini ses mouvements. Si le moteur est immobile, le pilote n’a peut-être pas de courant sur VDD, ou RST et SLP ne sont peut-être pas reliés.

## deeper:microsteps

Un NEMA 17 fait 200 pas entiers pour un tour. Le pilote peut aussi diviser chaque pas en moitiés, en quarts et en plus petits. Les broches MS choisissent cela. Des pas plus petits rendent le moteur plus doux et plus silencieux.

## deeper:current-limit

Un step-stick maintient le courant de bobine à la **limite de courant** que tu règles, pour que les bobines ne brûlent pas. L’alimentation du moteur lui-même, 12 V, est bien plus que ce que ses bobines demandent. Le pilote la hache en impulsions qui donnent juste le bon courant.
