<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type Due** est une grande carte rapide construite autour du SAM3X8E, une puce ARM 32 bits qui tourne à 84 MHz. Elle a la même disposition de broches que la carte de type Mega, mais elle fonctionne en **3,3 V** : un signal de 5 V sur une broche l'abîme.

Elle a 12 entrées analogiques, de A0 à A11, et deux broches **DAC**, DAC0 et DAC1. Un DAC (convertisseur numérique-analogique) donne une vraie tension stable, pas une impulsion PWM : analogWrite sur une broche DAC règle un niveau entre environ 0,55 V et 2,75 V.

Son port USB natif lui permet de se comporter comme un clavier ou une souris. Alimente-la par l'USB ou avec 7–12 V sur VIN.
