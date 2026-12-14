<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ATmega328P** est le microcontrôleur d'un Arduino Uno, tout seul dans une puce à 28 broches. Il fait tourner les mêmes programmes, en C ou en Python, avec les mêmes numéros de broches D0 à D13 et A0 à A5.

Sur une plaque d'essai, tu dois lui donner ce que la carte Uno lui donne : 5 V sur VCC (broche 7) et AVCC (broche 20), GND sur les broches 8 et 22, et une résistance de rappel de 10 kΩ entre RESET (broche 1) et le 5 V.

Son réglage **Horloge** est soit **Interne 8 MHz**, qui ne demande rien d'autre, soit **Quartz externe** : il lui faut alors un quartz de 16 MHz entre XTAL1 et XTAL2 (broches 9 et 10), avec un condensateur de 22 pF entre chacune et GND.
