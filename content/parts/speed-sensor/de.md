<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieser **Drehzahlsensor** ist ein Gabellichtschranken-Sensor mit einer Encoderscheibe mit 20 Schlitzen. Eine Infrarot-LED leuchtet über den Spalt zu einem Fototransistor, und ein LM393-Komparator macht daraus ein sauberes digitales Signal. Während sich die Scheibe dreht, geht **OUT** auf high, solange ein Steg das Licht blockiert, und auf low, solange ein Schlitz es durchlässt.

Die Platine hat drei Pins: VCC, GND und OUT, und läuft mit 4,5 V bis 5,5 V. Die Scheibe gibt **20 Impulse pro Umdrehung**, also kann ein Board, das sie zählt (am besten mit einem Interrupt), die Drehzahl berechnen: Impulse in einer Sekunde ÷ 20 × 60 ergibt Umdrehungen pro Minute.

Er passt zum Messen von Radgeschwindigkeit und Strecke eines Roboters, von Lüfterdrehzahlen und für Drehzahlmesser.
