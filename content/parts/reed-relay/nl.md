<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **reedrelais** is een reedschakelaar in een kleine spoel, in een chipbehuizing met 8 pinnen.

Zet 5 V over de spoel, van COIL+ (pin 1) naar COIL− (pin 8), en het magnetisch veld trekt de reedcontacten tegen elkaar, zodat de schakelaar tussen pin 4 en 5 sluit. De twee kanten zijn van elkaar gescheiden, dus het kan een aparte schakeling schakelen.

Zijn spoel heeft maar ongeveer 10 mA nodig en heeft een diode binnenin, dus een pin van een microcontroller kan het rechtstreeks aansturen. Zijn contacten kunnen tot 0,5 A geleiden.
