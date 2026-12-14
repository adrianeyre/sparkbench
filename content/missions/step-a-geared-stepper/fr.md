## title

Fais avancer un moteur pas à pas à réducteur

## summary

Un petit moteur pas à pas 28BYJ-48 a besoin de plus de courant qu’une broche de la carte n’en donne. Une carte pilote ULN2003 le fait avancer pour toi.

## complete

Ton moteur pas à pas fait un tour complet, puis un demi-tour en arrière. La carte envoie quatre broches selon un motif. Le pilote ULN2003 amplifie chacune, pour que les bobines du moteur reçoivent assez de courant. Les quatre LED du pilote s’allument à tour de rôle pendant que le moteur avance. Les engrenages du moteur transforment 2048 pas en un tour de l’arbre.

## step:add-driver

Ajoute une **carte pilote ULN2003**. Ses broches IN1 à IN4 vont aux broches 8, 9, 10 et 11 de la carte. Sa broche VCC va près du fil rouge et sa broche GND près du fil noir.

## step:add-motor

Ajoute un **moteur pas à pas 28BYJ-48**. Ses quatre fils de bobine vont aux quatre broches de sortie du pilote : bleu, rose, jaune et orange. Son fil rouge va au rail +. Appuie sur **Lancer** : le moteur fait un tour, puis un demi-tour en arrière.

## hint:needs-driver

Fais glisser une **carte pilote ULN2003** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:in1-not-on-pin

IN1 du pilote doit partager une colonne avec la broche 8 de la carte.

## hint:in4-not-on-pin

IN4 du pilote doit partager une colonne avec la broche 11 de la carte.

## hint:vcc-not-to-plus

VCC du pilote doit partager une colonne avec le fil rouge.

## hint:gnd-not-to-minus

GND du pilote doit partager une colonne avec le fil noir.

## hint:needs-motor

Fais glisser un **moteur pas à pas 28BYJ-48** du tiroir **Composants**.

## hint:red-not-to-plus

Le fil rouge du moteur doit rejoindre le rail +.

## hint:blue-not-on-driver

Le fil bleu du moteur doit partager une colonne avec OUT4 du pilote.

## hint:orange-not-on-driver

Le fil orange du moteur doit partager une colonne avec OUT1 du pilote.

## hint:program-silent

Appuie sur **Lancer** et attends un instant que la carte démarre son Programme.

## deeper:why-a-driver

Chaque bobine de ce moteur prend environ 100 mA. Une broche de carte donne environ 20 mA, donc elle ne peut pas faire le travail seule. L’ULN2003 contient sept interrupteurs à transistor Darlington. Chacun laisse un minuscule courant de broche commuter un gros courant de bobine. Les petites LED de la carte montrent quelles bobines sont allumées.

## deeper:gearing

Le moteur pas à pas prend 32 pas pour faire un tour. Un réducteur à l’intérieur le ralentit 64 fois. L’arbre a donc besoin de 2048 pas pour un tour. Il tourne lentement, mais avec une bonne force.
