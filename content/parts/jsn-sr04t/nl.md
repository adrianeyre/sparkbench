<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **JSN-SR04T** is een waterdichte ultrasone afstandssensor. Een afgesloten omvormer aan een kabel van 2,5 m stuurt een stoot geluid en luistert met dezelfde omvormer naar de echo; een stuurprintje meet de tijd. Hij gebruikt dezelfde pinnen als de HC-SR04: een puls van 10 µs op **Trig** start een meting, en **Echo** blijft hoog zolang het geluid heen en terug gaat.

Het stuurprintje heeft vier pinnen: 5V, Trig, Echo en GND, en werkt op 3 V tot 5,5 V. Hij meet van ongeveer **25 cm tot 4,5 m**. Dichterbij dan 25 cm trilt de omvormer nog na van zijn eigen stoot, dus hij kan de echo niet horen: dit is zijn dode zone.

Hij past bij het waterniveau in tanks, parkeersensoren voor auto's en robots voor buiten. Op een robot in de Arena meet hij de echte afstand vooruit.
