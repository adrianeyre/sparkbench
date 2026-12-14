<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **modulo USB-seriale FT232** collega i pin seriali di una scheda al computer, come un CH340. I suoi pin sono nell'ordine standard FTDI: GND, CTS, VCC, TXD, RXD, DTR.

TXD va all'RX del chip, e RXD va al suo TX. Collega insieme le masse.

DTR va basso quando il computer apre la porta. Attraverso un condensatore da 100 nF, può resettare un chip in stile Arduino così che riparta dall'inizio del suo programma.

Imposta il baud rate nelle sue impostazioni uguale a quello del programma.
