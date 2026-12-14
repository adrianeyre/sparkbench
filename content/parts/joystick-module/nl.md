<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **joystickmodule** is een duimstick op een klein printje. Onder de stick zitten twee potentiometers van 10 kΩ. De ene is voor links en rechts, op VRx. De andere is voor omlaag en omhoog, op VRy.

Als de stick in het midden staat, staat elke uitgang op de helft van de voeding, dus analogRead geeft ongeveer 512. Duw hem helemaal door en de waarde komt dicht bij 0 of dicht bij 1023.

Druk de stick omlaag om SW met GND te verbinden. SW heeft geen pull-up, dus gebruik INPUT_PULLUP.

Sleep op de werkbank de stick terwijl de simulatie draait. Laat los en hij veert terug naar het midden.
