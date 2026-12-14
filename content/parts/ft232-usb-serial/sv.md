<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **FT232 USB-seriemodul** kopplar ett korts serie-Ben till datorn, som en CH340. Dess Ben sitter i den vanliga FTDI-ordningen: GND, CTS, VCC, TXD, RXD, DTR.

TXD går till chipets RX, och RXD går till dess TX. Koppla ihop jordarna.

DTR går låg när datorn öppnar porten. Via en kondensator på 100 nF kan den återställa ett chip i Arduino-stil så att det startar sitt program igen.

Ställ in baudhastigheten i dess Inställningar så att den matchar programmet.
