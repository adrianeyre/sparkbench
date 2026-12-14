<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **BTS7960**-board is een grote H-brug voor één grote gelijkstroommotor. Hij kan tot 43 A en 27 V aan, dus hij heeft een koelplaat.

Maak R_EN en L_EN hoog om hem aan te zetten. Stuur PWM naar RPWM om de ene kant op te draaien, met LPWM laag. Stuur PWM naar LPWM om de andere kant op te draaien.

VCC is de 5 V-logicavoeding van het board. B+ en B− krijgen de motoraccu. M+ en M− gaan naar de motor.

Zonder 5 V op VCC doet het board helemaal niets.
