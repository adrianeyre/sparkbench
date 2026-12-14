<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **USB-Seriell-Modul FT232** verbindet die seriellen Pins eines Boards mit dem Computer, wie ein CH340. Seine Pins liegen in der üblichen FTDI-Reihenfolge: GND, CTS, VCC, TXD, RXD, DTR.

TXD geht an RX des Chips, und RXD geht an sein TX. Verbinde die Massen.

DTR geht auf low, wenn der Computer den Anschluss öffnet. Über einen 100-nF-Kondensator kann es einen Chip im Arduino-Stil zurücksetzen, damit er sein Programm neu startet.

Stelle in seinen Einstellungen die Baudrate passend zum Programm ein.
