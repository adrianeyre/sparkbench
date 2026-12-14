<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **FT232 USB-seriel-modul** forbinder et boards serielle ben med computeren, ligesom en CH340. Dets ben sidder i den almindelige FTDI-rækkefølge: GND, CTS, VCC, TXD, RXD, DTR.

TXD går til chippens RX, og RXD går til dens TX. Forbind stellene.

DTR går lav, når computeren åbner porten. Gennem en 100 nF-kondensator kan den nulstille en chip i Arduino-stil, så den starter sit program forfra.

Sæt baudraten i dets indstillinger, så den passer til programmet.
