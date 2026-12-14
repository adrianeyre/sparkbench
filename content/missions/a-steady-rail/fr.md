## title

Un rail stable

## summary

Un régulateur transforme une tension haute et fluctuante en une tension plus basse et stable. Construis un rail à partir d'une alimentation de 18 V.

## complete

Le régulateur a fait descendre 18 V à une tension plus basse et stable, et la LED s'est allumée avec. Un 7805 donne 5 V, un 7812 donne 12 V et un AMS1117 donne 3,3 V. La tension en trop se transforme en chaleur dans le régulateur. Les deux condensateurs lissent les bosses.

## step:add-regulator

L'alimentation donne 18 V. Ajoute un **régulateur**. N'importe lequel convient, comme le **7805**, le **7812** ou l'**AMS1117**. Branche sa patte **IN** au rail + et sa patte **GND** au rail −. Laisse **OUT** libre.

## step:add-lamp

Ajoute une **résistance** et une **LED rouge** après la patte **OUT**. Règle la résistance sur 1 kΩ. Mets la patte courte de la LED sur le rail −. Appuie sur **Lancer**. La LED s'allume, et la sortie reste bien en dessous de 18 V.

## step:add-capacitors

Ajoute deux **condensateurs électrolytiques de 63 V** pour lisser le rail. 18 V seraient trop pour un petit condensateur de 16 V. Mets-en un entre **IN** et **GND**, et un entre **OUT** et **GND**. Leurs pattes longues vont vers la tension la plus haute. Règle celui de **IN** sur 100 µF et celui de **OUT** sur 1 µF. Appuie sur **Lancer**.

## hint:needs-regulator

Fais glisser un **régulateur** du tiroir **Composants** vers la plaque.

## hint:input-not-wired

La patte **IN** du régulateur doit aller au rail +.

## hint:ground-not-wired

La patte **GND** du régulateur doit aller au rail −.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Ajoute une **LED** après la patte **OUT** du régulateur.

## hint:output-voltage

La sortie du régulateur n'est pas bonne. Vérifie que ses trois pattes sont branchées.

## hint:output-low

Presque aucune tension ne sort. Vérifie que **IN** est sur le rail + et **GND** sur le rail −.

## hint:output-high

La sortie est aussi haute que l'alimentation. Vérifie que **OUT** est la patte qui alimente la LED.

## hint:led-current

Le courant de la LED n'est pas bon. La résistance est-elle réglée sur 1 kΩ ?

## hint:led-dark

La LED est éteinte. Est-elle dans le bon sens, et branchée à la patte **OUT** ?

## hint:needs-capacitors

Ajoute deux **condensateurs**, un de chaque côté du régulateur.

## hint:cap-not-wired

La patte courte de chaque condensateur va au rail −.

## deeper:wasted-heat

Un régulateur linéaire brûle ce qu'il n'utilise pas. Un 7805 sur 18 V fait chuter 13 V. Avec 100 mA qui passent, cela fait 13 × 0,1 = 1,3 W de chaleur. C'est pourquoi une grosse chute gaspille de l'énergie et chauffe.

## deeper:dropout

Un régulateur a besoin que son entrée soit un peu au-dessus de sa sortie pour fonctionner. Un 7805 a besoin d'environ 7 V en entrée. Les régulateurs à faible chute de tension comme le LM2940, le LP2950 et l'AMS1117 se contentent de bien moins.
