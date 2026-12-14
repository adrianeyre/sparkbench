## title

Trouver un battement de cœur

## summary

Un MAX30102 envoie de la lumière dans le bout d’un doigt et regarde ce signal faiblir à chaque battement. Une carte compte les battements.

## complete

Ton cardiofréquencemètre fonctionne. Le sang absorbe plus de lumière chaque fois que le cœur le pousse dans ton doigt. Le MAX30102 envoie les mesures de lumière à la carte par I2C. La carte repère les creux, mesure le temps entre eux et affiche les battements par minute.

## step:add-sensor

Ajoute un **capteur de fréquence cardiaque MAX30102**. Son VIN va à la broche **5V** de la carte et son GND près du fil noir. Son SDA va à **A4** et son SCL à **A5**.

## step:put-a-finger-on

Appuie sur **Lancer** et ouvre le **Moniteur série**. Sélectionne le capteur et active **Doigt sur le capteur**. Après quelques battements, la carte affiche les battements par minute.

## tip:put-a-finger-on

Appuie sur **Lancer**, puis sélectionne le capteur et active **Doigt sur le capteur**.

## hint:needs-sensor

Fais glisser un **capteur de fréquence cardiaque MAX30102** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:vin-not-to-5v

Le VIN du capteur doit partager une colonne avec la broche **5V** de la carte.

## hint:gnd-not-to-minus

Le GND du capteur doit partager une colonne avec le fil noir.

## hint:sda-not-on-a4

Le SDA du capteur doit partager une colonne avec la broche **A4** de la carte.

## hint:scl-not-on-a5

Le SCL du capteur doit partager une colonne avec la broche **A5** de la carte.

## hint:no-beats

La carte n’a pas encore trouvé de battement. Appuie sur **Lancer**, active **Doigt sur le capteur** et attends quelques secondes.

## deeper:red-and-infrared

Le MAX30102 a une LED rouge et une LED infrarouge. Le sang qui transporte de l’oxygène les absorbe différemment. Comparer les deux mesures peut montrer combien d’oxygène le sang transporte. Cette Mission compte seulement les battements avec la lumière infrarouge.
