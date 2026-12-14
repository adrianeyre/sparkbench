<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **adaptador USB-serie** (a menudo llamado adaptador FTDI, por el chip de un fabricante) convierte el USB del ordenador en un puerto serie. Te permite cargar programas en una placa que no tiene USB propio, como la placa de estilo Pro Mini, y usar con ella el monitor serie.

Conéctalo cruzado: el **TXD** del adaptador (lo que envía) al RX de la placa, su **RXD** (lo que recibe) al TX de la placa, y **GND** a GND. Su VCC puede alimentar la placa. Un ajuste de jumper elige 5 V o 3,3 V para VCC y los niveles de señal: haz que coincida con la placa, porque 5 V en una placa de 3,3 V la dañan.

Su pin DTR se pone en LOW cuando el ordenador abre el puerto, lo que reinicia la placa y la deja lista para un programa nuevo.
