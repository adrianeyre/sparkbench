<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ISD1820** est un enregistreur de voix sur une petite carte. Maintiens **REC** à HIGH et il enregistre ce que son micro entend, jusqu'à 10 secondes. Ensuite, un front montant sur **PLAYE** joue tout le message une fois, et **PLAYL** le joue tant qu'il est maintenu à HIGH. **FT** (passage direct) envoie le micro directement au haut-parleur, comme une toute petite sono. Le message reste dans la mémoire de la puce quand le courant est coupé.

La carte a un connecteur à six broches (VCC, GND, REC, PLAYE, PLAYL et FT), le micro rond, trois boutons qui font la même chose que les broches REC, PLAYE et PLAYL, une LED rouge qui s'allume pendant l'enregistrement, et deux broches pour son petit haut-parleur de 8 Ω. Il fonctionne de 3 à 5 V. Chaque broche de commande est tirée vers le bas à l'intérieur, donc un bouton-poussoir relié à VCC, ou une broche de sortie d'une carte, la fait marcher.

Sur l'établi, ce que le micro entend est son stimulus **Son au micro** : la hauteur du son devant lui. Change-le pendant que REC est maintenu et l'enregistrement suit tes changements. Il convient aux sonnettes qui parlent, aux cartes de vœux, aux jouets et aux rappels parlés.
