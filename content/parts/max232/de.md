<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **MAX232** ist ein Chip, mit dem ein Board mit einer alten seriellen RS-232-Schnittstelle sprechen kann. Die serielle Leitung eines Boards hat 0 V und 5 V. Eine RS-232-Leitung schwingt von etwa −8 V bis +8 V und steht auf dem Kopf: Im Ruhezustand liegt sie bei −8 V.

Der Chip erzeugt diese hohen Spannungen aus 5 V. Er nutzt vier 1-µF-Kondensatoren als Ladungspumpe. Setze sie an C1+ und C1−, C2+ und C2−, V+ und V−.

T1IN nimmt das TX des Boards auf, und T1OUT sendet es als RS-232 hinaus. R1IN nimmt eine RS-232-Leitung auf, und R1OUT gibt sie an das RX des Boards.

Zwei MAX232-Chips gegeneinander lassen zwei Boards über ein langes Kabel sprechen.
