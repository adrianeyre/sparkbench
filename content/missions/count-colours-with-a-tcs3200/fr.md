## title

Compter les couleurs avec un TCS3200

## summary

Un TCS3200 transforme chaque couleur de lumière en un flot d’impulsions. Une carte les chronomètre et allume la LED de la couleur la plus forte.

## complete

Ton capteur de couleur fonctionne. Le TCS3200 a quatre filtres de couleur. La carte en choisit un avec les broches S2 et S3 et mesure combien de temps OUT reste bas. Une impulsion plus courte veut dire plus de cette couleur. La carte allume la LED rouge, verte ou bleue pour la plus forte.

## step:add-sensor

Ajoute un **Capteur de couleur TCS3200**. Ses broches S0, S1, S2 et S3 vont aux broches **D4**, **D5**, **D6** et **D7** de la carte. Son OUT va à **D8**. Son VCC va à la broche **5V** de la carte et son GND près du fil noir.

## step:show-red

Appuie sur **Lancer**. La carte affiche une durée d’impulsion pour chaque couleur. Puis sélectionne le capteur et choisis le préréglage **Tomate mûre** pour sa **Couleur**. La LED rouge s’allume.

## tip:show-red

Appuie sur **Lancer**, puis sélectionne le capteur et choisis le préréglage **Tomate mûre** pour **Couleur**.

## hint:needs-sensor

Fais glisser un **Capteur de couleur TCS3200** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:vcc-not-to-5v

Le VCC du capteur doit partager une colonne avec la broche **5V** de la carte.

## hint:gnd-not-to-minus

Le GND du capteur doit partager une colonne avec le fil noir.

## hint:s0-not-on-d4

Le S0 du capteur doit partager une colonne avec la broche **D4** de la carte.

## hint:s3-not-on-d7

Le S3 du capteur doit partager une colonne avec la broche **D7** de la carte.

## hint:out-not-on-d8

Le OUT du capteur doit partager une colonne avec la broche **D8** de la carte.

## hint:no-reading

La carte n’a affiché aucune mesure de couleur. Appuie sur **Lancer** et vérifie les fils du capteur.

## hint:red-lit

Le courant de la LED rouge n’est pas encore bon.

## hint:colour-not-red

La LED rouge est éteinte. Sélectionne le capteur et choisis le préréglage **Tomate mûre** pour **Couleur** pendant que le circuit fonctionne.

## deeper:pulse-timing

Le TCS3200 transforme la lumière en signal carré. Plus il y a de lumière de la couleur choisie, plus le signal est rapide. Les broches S0 et S1 réduisent l’échelle du signal pour qu’une carte puisse le suivre. La carte mesure combien de temps OUT reste bas : une impulsion courte est un signal rapide, et un signal rapide est une couleur forte.
