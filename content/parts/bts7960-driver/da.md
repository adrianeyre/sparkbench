<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **BTS7960**-board er en stor H-bro til én stor DC-motor. Det kan klare op til 43 A og 27 V, så det har en køleplade.

Sæt R_EN og L_EN høj for at tænde det. Send PWM til RPWM for at køre den ene vej, med LPWM lav. Send PWM til LPWM for at køre den anden vej.

VCC er 5 V-logikforsyningen fra boardet. B+ og B− tager motorbatteriet. M+ og M− går til motoren.

Uden 5 V på VCC gør boardet slet ingenting.
