<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **diode laser** produit un fin faisceau rouge. Celle-ci fait 650 nm et 5 mW, dans un petit boîtier métallique à trois fils.

Alimente COM depuis le + à travers une résistance, et relie LD au −. En dessous d'environ 20 mA, elle ne fait que luire. Au-dessus, elle produit l'effet laser et tu vois le faisceau. 30 mA, c'est à peu près bien, alors prends 100 Ω sous 5 V. Ne l'utilise jamais sans résistance : au-dessus de 40 mA, elle grille.

PD est un minuscule capteur de lumière dans le boîtier. Son courant suit le laser, ce qui permet à un circuit de commande de garder la puissance stable.

Ne regarde jamais dans le faisceau.
