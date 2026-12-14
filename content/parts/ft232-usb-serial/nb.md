<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **FT232 USB-seriellmodul** kobler seriellpinnene på et kort til datamaskinen, som en CH340. Pinnene står i standard FTDI-rekkefølge: GND, CTS, VCC, TXD, RXD, DTR.

TXD går til RX på brikken, og RXD går til TX. Koble sammen jordene.

DTR går lav når datamaskinen åpner porten. Gjennom en kondensator på 100 nF kan den tilbakestille en brikke av Arduino-typen, så den starter programmet sitt på nytt.

Still inn baudraten i innstillingene slik at den passer med programmet.
