## title

Un menu avec deux pavés

## summary

Un interrupteur 5 directions utilise une broche par direction. Un clavier AD met cinq boutons sur une seule broche analogique.

## complete

La carte a nommé chaque bouton sur lequel tu as appuyé. L’interrupteur 5 directions a eu besoin de cinq broches et d’un fil commun. Le clavier AD n’a eu besoin que d’une broche : chaque bouton fait sa propre tension, et la carte les distingue grâce à la lecture.

## step:add-ad

Une carte **microcontrôleur** avec une LED jaune est déjà en place. Ajoute un **Clavier AD**. Relie sa broche OUT à la broche A0 de la carte, sa broche **+** à la broche 5V et sa broche GND au fil noir. Appuie sur **Lancer**, sélectionne le clavier et appuie sur **Bouton 3**.

## step:add-nav

Ajoute un **Interrupteur de navigation 5 directions**. Relie sa broche COM au fil noir. Relie ses broches UP, DWN, LFT, RHT et MID aux broches 2, 3, 4, 5 et 6 de la carte. Appuie sur **Lancer**, sélectionne l’interrupteur et utilise **Pousser vers le haut**.

## hint:needs-ad

Fais glisser un **Clavier AD** du tiroir **Composants** sur l’établi.

## hint:out-not-on-a0

La broche OUT du clavier doit rejoindre la broche A0 de la carte.

## hint:vcc-not-on-5v

La broche + du clavier doit rejoindre la broche 5V de la carte.

## hint:ad-gnd-not-to-minus

La broche GND du clavier doit rejoindre le fil noir.

## hint:button-not-seen

La carte n’a pas vu « Button 3 ». Appuie sur **Lancer**, puis sélectionne le clavier et appuie sur **Bouton 3**.

## hint:needs-nav

Fais glisser un **Interrupteur de navigation 5 directions** du tiroir **Composants** sur l’établi.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:com-not-to-minus

La broche COM de l’interrupteur doit rejoindre le fil noir.

## hint:up-not-on-pin

La broche UP de l’interrupteur doit rejoindre la broche 2 de la carte.

## hint:mid-not-on-pin

La broche MID de l’interrupteur doit rejoindre la broche 6 de la carte.

## hint:up-not-seen

La carte n’a pas vu « Up ». Appuie sur **Lancer**, puis sélectionne l’interrupteur et utilise **Pousser vers le haut**.

## deeper:ladder-of-voltages

À l’intérieur du clavier AD, une chaîne de résistances se trouve entre l’alimentation et la broche OUT. Chaque bouton prend la chaîne à un endroit différent, donc chacun fait sa propre tension. Une broche analogique peut distinguer cinq boutons. Le prix à payer : deux boutons pressés ensemble donnent une lecture brouillée.
