<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **BTS7960**-kort er en stor H-bro for én stor DC-motor. Den tåler opptil 43 A og 27 V, så den har en kjøleribbe.

Sett R_EN og L_EN høy for å slå den på. Send PWM til RPWM for å kjøre én vei, med LPWM lav. Send PWM til LPWM for å kjøre den andre veien.

VCC er 5 V logikkforsyning fra kortet. B+ og B− tar motorbatteriet. M+ og M− går til motoren.

Uten 5 V på VCC gjør kortet ingenting i det hele tatt.
