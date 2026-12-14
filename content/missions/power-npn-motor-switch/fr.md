## title

Interrupteur de moteur à transistor de puissance

## summary

Un transistor NPN de puissance peut porter le courant dont un moteur a besoin. Utilise-en un pour faire tourner un moteur.

## complete

Ton moteur tourne. Un petit courant dans la résistance de base laisse passer un courant bien plus grand dans le moteur. Un TIP31C, un TIP41C, un MJE3055 ou un BD139 feraient tous ce travail. La diode absorbe le pic que fait le moteur quand il s'arrête.

## step:add-transistor

Ajoute un **transistor NPN de puissance**. Un **TIP31C** est un bon début. Un **TIP41C**, **MJE3055** ou **BD139** convient aussi. Son émetteur (E) va au fil noir. Sa base (B) va près de la résistance de 470 Ω. Son collecteur (C) va près de la patte du bas du moteur.

## step:add-button

Ajoute un **bouton-poussoir** du fil rouge à la résistance de 470 Ω. Appuie sur **Lancer** et maintiens-le avec **Maintenir appuyé**. Le moteur tourne.

## hint:needs-transistor

Fais glisser un transistor NPN de puissance du tiroir **Composants**. Un TIP31C est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:emitter-not-to-minus

L'émetteur (E) doit partager une colonne avec le fil noir, pour être relié à −.

## hint:base-not-to-resistor

La base (B, la patte du milieu) doit partager une colonne avec la résistance de 470 Ω.

## hint:collector-not-to-motor

Le collecteur (C) doit partager une colonne avec la patte du bas du moteur.

## hint:needs-button

Fais glisser un bouton-poussoir du tiroir **Composants**.

## hint:motor-current

Le courant du moteur n'est pas encore bon.

## hint:motor-off

Le moteur ne tourne pas. Maintiens le bouton avec **Maintenir appuyé**. Vérifie que le bouton relie le fil rouge à la résistance de 470 Ω.

## deeper:tab

Les transistors de puissance ont une languette métallique. Elle évacue la chaleur. Un moteur peut tirer un ampère ou plus, et un petit transistor TO-92 grillerait. Un TIP31C supporte 3 A, un TIP41C 6 A et un MJE3055 10 A.
