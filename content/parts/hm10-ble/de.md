<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **HM-10** ist ein serielles Modul für Bluetooth Low Energy (BLE oder Bluetooth 4.0). Wie das HC-05 reicht es die serielle Schnittstelle eines Boards mit 9600 Baud an ein Handy oder an ein anderes HM-10 weiter, aber es nutzt die neuere, stromsparende Art von Bluetooth, mit der Handys über Apps sprechen und die viel weniger Strom braucht.

Weil BLE eine andere Art von Funk ist, kann sich ein HM-10 nicht mit einem HC-05 oder HC-06 verbinden. Es hat sechs Pins: STATE (HIGH, solange es verbunden ist), VCC, GND, TXD, RXD und BRK. Ziehst du BRK auf LOW, bricht die Verbindung ab. VCC verträgt 3,6 bis 6 V, und RXD und TXD arbeiten mit 3,3 V, daher braucht TX eines 5-V-Boards einen Spannungsteiler.

Es antwortet auf AT-Befehle, solange nichts verbunden ist: `AT+NAME?` ergibt OK+NAME: und seinen Namen, und `AT+ROLE1` macht es zu einer Zentrale (Master), die sich mit einem anderen HM-10 mit demselben Namen verbindet. Es passt zu Handy-Apps und Projekten mit Batterie.
