<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **USB-Seriell-Modul CH340** verbindet die seriellen Pins eines Boards mit dem Computer. Steck es in USB, und der serielle Monitor zeigt, was das Board sendet.

Kreuze die Leitungen. TXD des Moduls geht an RX des Boards, und sein RXD geht an TX des Boards. Verbinde auch die Massen.

Stelle in seinen Einstellungen die Baudrate passend zum Programm ein. Passen sie nicht zusammen, kommt der Text als Kauderwelsch heraus.

Ein Jumper wählt 5-V- oder 3,3-V-Logik. Die Pins 5V und 3V3 können auch eine kleine Schaltung über USB versorgen.
