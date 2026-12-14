<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Platine im Digispark-Stil** ist ein winziges Board rund um den ATtiny85, einen Chip mit acht Pins. Sie hat keine USB-Buchse: Das Ende der Platine ist wie ein USB-Stecker geformt, also steckt sie direkt im Computer.

Sie hat sechs Pins, P0 bis P5, und keine serielle Schnittstelle. Stattdessen macht die Bibliothek DigiKeyboard sie zu einer **USB-Tastatur**: Ein Programm kann Text tippen und Tasten auf dem Computer drücken. DigiKeyboard.delay wartet und hält dabei USB am Leben.

P3 und P4 führen die USB-Signale; P3 hat einen Pull-up-Widerstand von 1,5 kΩ, liest also HIGH, wenn nichts angeschlossen ist. Ihre LED hängt an P1. Versorge sie über USB oder mit 7–16 V an VIN.
