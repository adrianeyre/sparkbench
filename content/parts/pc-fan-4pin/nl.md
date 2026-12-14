<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **pc-ventilator met 4 pinnen** is een computerventilator van 12 V die je kunt regelen.

De blauwe draad is PWM. Stuur er een PWM-signaal naar om de snelheid in te stellen. Zonder signaal draait hij op volle toeren.

De groene draad is de toerenteller. Die pulseert twee keer per omwenteling. Het is een open drain, dus geef hem een pull-up. Tel de pulsen om de snelheid uit te rekenen.

Verbind GND van de ventilator met GND van het board.
