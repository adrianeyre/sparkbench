<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł USB-szeregowy FT232** łączy piny szeregowe płytki z komputerem, tak jak CH340. Jego piny są w standardowej kolejności FTDI: GND, CTS, VCC, TXD, RXD, DTR.

TXD idzie do RX układu, a RXD do jego TX. Połącz masy.

DTR przechodzi w stan niski, gdy komputer otwiera port. Przez kondensator 100 nF może zresetować układ w stylu Arduino, żeby zaczął swój program od nowa.

Ustaw prędkość transmisji w jego Ustawieniach tak samo jak w programie.
