<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **HC-06** ist ein serielles Bluetooth-Modul, der einfachere Cousin des HC-05. Schließe es an die serielle Schnittstelle eines Boards an, dann geht, was das Board auf TX sendet, per Bluetooth an ein Handy, und was das Handy sendet, kommt am RX des Boards an, mit 9600 Baud.

Es hat vier Pins (VCC, GND, TXD und RXD), wo das HC-05 sechs hat: Es gibt kein EN und kein STATE. Es kann nur Slave sein, wartet also darauf, dass sich ein Handy oder ein HC-05-Master mit ihm verbindet; selbst kann es nie eine Verbindung starten. VCC verträgt 3,6 bis 6 V, und RXD und TXD arbeiten mit 3,3 V, daher geht TX eines 5-V-Boards über einen Spannungsteiler (1 kΩ und 2 kΩ) an RXD.

Es antwortet auf AT-Befehle, wann immer nichts verbunden ist, ohne dass du eine Taste drücken musst. Seine Antworten haben keine Zeilenenden: `AT` ergibt OK, und `AT+NAMEROBOT` benennt es um und ergibt OKsetname. Es passt zu Projekten, die mit dem Handy gesteuert werden und bei denen das Board nur darauf wartet, verbunden zu werden.
