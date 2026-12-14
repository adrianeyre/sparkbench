## title

Échanger le transistor de commutation

## summary

Beaucoup de petits transistors NPN font le même travail. Utilises-en un pour commander une LED avec un bouton.

## complete

Ta LED s’allume. Un BC337, un BC548, un BC549, un BC550, un 2N4401, un S8050, un 2N5551 ou un MPSA42 feraient tous ce travail. Ils diffèrent par le gain, par le courant qu’ils portent et par la tension qu’ils supportent. Pour un petit interrupteur de LED, n’importe lequel convient.

## step:add-transistor

Ajoute un petit **transistor NPN**. Un **BC337** est un bon début. Un **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** ou **MPSA42** convient aussi. Son émetteur (E) va au fil noir. Sa base (B) va près de la résistance de 10 kΩ. Son collecteur (C) va près de la patte courte de la LED.

## step:add-button

Ajoute un **bouton-poussoir** du fil rouge à la résistance de 10 kΩ. Appuie sur **Lancer** et maintiens-le avec **Maintenir appuyé**. La LED s’allume.

## hint:needs-transistor

Fais glisser un petit transistor NPN du tiroir **Composants**. Un BC337 est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:emitter-not-to-minus

L’émetteur (E) doit partager une colonne avec le fil noir, pour être relié à −.

## hint:base-not-to-resistor

La base (B, la patte du milieu) doit partager une colonne avec la résistance de 10 kΩ.

## hint:collector-not-to-led

Le collecteur (C) doit partager une colonne avec la patte courte de la LED.

## hint:needs-button

Fais glisser un bouton-poussoir du tiroir **Composants**.

## hint:led-current

Le courant de la LED n’est pas encore bon.

## hint:led-off

La LED est éteinte. Maintiens le bouton avec **Maintenir appuyé**. Vérifie que le bouton relie le fil rouge à la résistance de 10 kΩ.

## deeper:lookalikes

Ces transistors se ressemblent et utilisent tous les mêmes trois pattes: E, B et C. Leurs numéros montrent les différences. Le BC337 porte jusqu’à 800 mA. Le 2N5551 et le MPSA42 supportent une tension bien plus haute, plus de 100 V. Le 2N4401 et le S8050 sont de bons polyvalents. Rien de tout cela ne compte pour une petite LED, donc n’importe lequel convient.
