<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El adaptador de nivel **TXS0108** une dos tensiones lógicas en ocho líneas a la vez, en ambos sentidos, sin pin de dirección. El lado A funciona a la tensión más baja, de 1,2 a 3,6 V en VA; el lado B a la más alta, de 1,65 a 5,5 V en VB. Un alto en A1 sale como un alto a la tensión de VB en B1, y un alto de 5 V en B1 sale en A1 a no más de VA.

Va en una placa pequeña con dos filas: VA, A1 a A8 y OE en una, VB, B1 a B8 y GND en la otra. OE debe estar en alto (únelo a VA) para que los canales funcionen; en bajo, ambos lados quedan flotando. VA debe ser siempre la alimentación más baja.

Cada canal pasa las señales por un interruptor con pull-ups débiles, así que sirve para entradas lógicas, como la salida de un sensor de 5 V hacia una placa de 3,3 V, pero no para LED ni otras cargas que necesiten corriente.
