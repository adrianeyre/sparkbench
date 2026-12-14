## title

Choisir un optocoupleur

## summary

Un optocoupleur transmet un signal par la lumière, donc il n'y a aucun fil entre les deux côtés.

## complete

Le bouton a allumé une minuscule LED à l'intérieur de la puce. Sa lumière a mis en marche un transistor de l'autre côté, qui a allumé ta LED. Le TLP521, le LTV817, le 4N25 et le 4N35 font tous cela. Le 4N25 et le 4N35 ont six broches, donc vérifie où sont les broches de sortie.

## step:add-chip

Un **bouton-poussoir** et une résistance de 1 kΩ sont prêts du côté entrée. Ajoute une puce **optocoupleur** au-dessus de l'espace central, à côté d'eux. N'importe lequel convient : un TLP521, un LTV817, un 4N25 ou un 4N35.

## step:add-led

Ajoute une **résistance** de 1 kΩ et une **LED** verte du côté + à la sortie de la puce. Appuie sur **Lancer** et maintiens le bouton avec **Maintenir appuyé**. La LED s'allume.

## hint:needs-chip

Fais glisser la puce optocoupleur du tiroir **Composants** vers l'espace central.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:led-off-when-pressed

La LED est éteinte. Maintiens le bouton et vérifie que la patte courte de la LED rejoint la broche de sortie de la puce.

## deeper:isolation

Les deux côtés d'un optocoupleur sont **isolés** : seule la lumière traverse l'espace. Cela empêche un côté bruyant ou à haute tension d'abîmer un côté fragile. Le 4N35 laisse passer plus de courant que le 4N25, pour le même courant d'entrée.
