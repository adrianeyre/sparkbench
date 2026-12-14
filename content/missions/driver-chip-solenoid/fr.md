## title

Actionner un solénoïde avec une puce

## summary

Un ULN2803 contient huit interrupteurs à transistors et les diodes qui les protègent. Une entrée attire un solénoïde de 12 V.

## complete

Tu as maintenu le bouton et le solénoïde s’est attiré. L’ULN2803 est un réseau de huit interrupteurs Darlington. Chacun peut tirer une grosse charge vers le rail −. Sa broche COM relie des diodes intégrées à +, donc le pic de tension du solénoïde quand il s’éteint est absorbé. Tu n’avais besoin d’aucune diode en plus.

## step:add-driver

Ajoute une **puce pilote ULN2803**. Place-la au-dessus de la rainure centrale. Sa broche 1 va près de la résistance de 10 kΩ. Sa broche 9 va près du fil noir. Sa broche COM, la broche 10, va près du fil rouge.

## step:add-solenoid

Ajoute un **solénoïde**. Un modèle **12 V** convient à cette alimentation. Une patte va près du fil rouge. L’autre va à la broche 18 de la puce. Appuie sur **Lancer**, sélectionne le bouton et utilise **Maintenir appuyé**: le solénoïde s’attire.

## hint:needs-driver

Fais glisser un **pilote ULN2803** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:input-not-on-resistor

La broche 1 doit partager une colonne avec la résistance de 10 kΩ.

## hint:ground-not-low

La broche 9 doit partager une colonne avec le fil noir.

## hint:com-not-high

La broche 10 (COM) doit partager une colonne avec le fil rouge.

## hint:needs-solenoid

Fais glisser un **solénoïde** du tiroir **Composants**.

## hint:solenoid-not-to-plus

Une patte du solénoïde doit partager une colonne avec le fil rouge.

## hint:solenoid-not-on-chip

L’autre patte du solénoïde doit partager une colonne avec la broche 18 de la puce.

## hint:solenoid-current

Le solénoïde ne reçoit pas encore le bon courant.

## hint:solenoid-off

Le solénoïde est immobile. Sélectionne le bouton et utilise **Maintenir appuyé**. Vérifie que les broches 9 et 10 de la puce sont câblées.

## deeper:arrays-of-switches

L’ULN2003 contient sept de ces interrupteurs et l’ULN2803 en contient huit. Utilises-en un pour une grosse charge, ou tous pour une rangée de charges: relais, lampes ou bobines d’un moteur pas à pas. Chaque sortie peut absorber environ 500 mA.
