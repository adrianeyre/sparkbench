<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo USB-serie FT232** une los pines serie de una placa al ordenador, como un CH340. Sus pines van en el orden estándar de FTDI: GND, CTS, VCC, TXD, RXD, DTR.

TXD va al RX del chip, y RXD va a su TX. Une las tierras.

DTR pasa a bajo cuando el ordenador abre el puerto. A través de un condensador de 100 nF, puede reiniciar un chip tipo Arduino para que empiece de nuevo su programa.

Fija la velocidad en baudios en sus ajustes para que coincida con el programa.
