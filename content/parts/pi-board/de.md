<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Pi-ähnlicher Einplatinencomputer** ist ein kleiner, aber vollständiger Computer, gebaut um den Chip BCM2711. Hier führt er nach einem kurzen Start ein Python-Programm aus.

Er sitzt neben der Steckplatine. Seine Header-Pins arbeiten mit 3,3 V und nutzen BCM-Nummern, GPIO 17 ist also LED(17) im Code. Er hat auch eine USB-Buchse, die du mit der eines anderen Boards verbinden kannst.

Nutze ihn, um Python auszuführen, das mit der Bibliothek gpiozero LEDs, Taster und Motoren steuert, und um über USB per serieller Verbindung mit einem Mikrocontroller-Board zu sprechen.
