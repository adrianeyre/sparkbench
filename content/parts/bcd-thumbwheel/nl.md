<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **BCD-duimwielschakelaar** toont een cijfer van 0 tot 9. Klik op + of − om het te veranderen. Zijn vier pinnen geven het cijfer als binair getal: pin 1, pin 2, pin 4 en pin 8.

Elke bit die aan staat, verbindt zijn pin met de gemeenschappelijke pin C. Sluit C aan op GND en gebruik INPUT_PULLUP, zodat een bit die aan staat LOW leest.

Tel de waarden op van de pinnen die LOW lezen, en je hebt het cijfer. Voor 6 lezen pin 2 en 4 LOW.
