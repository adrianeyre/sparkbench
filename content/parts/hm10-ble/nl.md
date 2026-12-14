<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **HM-10** is een seriële module voor Bluetooth Low Energy (BLE, of Bluetooth 4.0). Net als de HC-05 geeft hij de seriële poort van een board op 9600 baud door aan een telefoon, of aan een andere HM-10, maar hij gebruikt de nieuwere zuinige soort Bluetooth, waarmee telefoons via apps praten en die veel minder stroom gebruikt.

Omdat BLE een andere soort radio is, kan een HM-10 niet verbinden met een HC-05 of een HC-06. Hij heeft zes pinnen: STATE (HIGH zolang er verbinding is), VCC, GND, TXD, RXD en BRK. BRK LOW trekken verbreekt de verbinding. VCC neemt 3,6 tot 6 V en RXD en TXD zijn 3,3 V, dus TX van een 5 V-board heeft een spanningsdeler nodig.

Hij beantwoordt AT-opdrachten zolang er niets verbonden is: `AT+NAME?` geeft OK+NAME: en zijn naam, en `AT+ROLE1` maakt hem een central (master) die verbindt met een andere HM-10 met dezelfde naam. Hij past bij telefoonapps en projecten op batterijen.
