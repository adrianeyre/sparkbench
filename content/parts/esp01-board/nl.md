<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **ESP-01-achtige module** is een piepklein board dat weinig meer is dan een ESP8266-wifichip, zijn flashgeheugen en een antenne die in koper is gedrukt. Het werkt op 3,3 V en heeft maar acht pinnen in twee rijen: 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0 en GPIO 2.

Het heeft geen USB-aansluiting, geen spanningsregelaar en geen eigen resetschakeling. Verbind CH_PD (chip aan) met 3,3 V, anders start het nooit, en geef het nooit 5 V. Zijn blauwe led zit op de TX-pin en brandt als die pin LOW is. Twee rijen pinnen zo dicht bij elkaar passen niet op een breadboard, dus het staat op de werkbank en je verbindt elke pin apart.

Gebruik het om wifi toe te voegen aan een klein apparaatje: een knop op GPIO 0 of een led op GPIO 2 die verslag doet aan het netwerk, geprogrammeerd in C. In Sparkbench is het netwerk nep, binnen je browser.
