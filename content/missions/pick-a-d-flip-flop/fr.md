## title

Choisis une bascule D

## summary

Une bascule D copie un interrupteur seulement quand tu appuies sur le bouton d’horloge, puis s’en souvient.

## complete

La bascule D a mémorisé un bit. L’interrupteur disait quoi garder, et le bouton d’horloge disait quand. Le 74HCT74 et le 74LS74 en contiennent chacun deux.

## step:add-chip

Un **interrupteur à bascule** (allumé) et un **bouton-poussoir** sont prêts. Ajoute une puce **bascule D** au-dessus de l’espace central, à côté d’eux. N’importe laquelle convient : un 74HCT74 ou un 74LS74, ou le 74HC74.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** verte de la sortie Q au côté −. Appuie sur **Lancer**. Tape sur le bouton avec **Maintenir appuyé** et relâche. La LED s’allume et reste allumée.

## hint:needs-chip

Fais glisser la puce bascule D du tiroir **Composants** vers l’espace central.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:bit-not-stored

La LED est éteinte. L’interrupteur de données est-il allumé ? Tape une fois sur le bouton d’horloge et relâche.

## deeper:edge

Une bascule D copie D vers Q seulement à l’instant où l’horloge monte. Le reste du temps, elle ignore D. C’est comme ça qu’elle garde un bit.
