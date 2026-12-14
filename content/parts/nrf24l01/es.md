<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **nRF24L01** es una pequeña radio de 2,4 GHz. Envía mensajes cortos, de hasta 32 bytes cada uno, a otros módulos nRF24L01 a través de una habitación. Una placa lo configura y le pasa los mensajes por SPI (CE, CSN, SCK, MOSI y MISO). Su pin IRQ se pone en LOW cuando llega un mensaje o termina un envío.

Dos radios solo se oyen cuando están de acuerdo en todo: el mismo canal (0 a 125), la misma velocidad de datos (250 kbps, 1 Mbps o 2 Mbps), el mismo tamaño de datos y una dirección de cinco bytes en la que escribe el emisor y en la que el receptor tiene abierto un canal de lectura. El receptor debe estar escuchando. Cuando un mensaje llega, el receptor devuelve un acuse de recibo, así que el emisor sabe que llegó.

Funciona solo a 3,3 V: 5 V lo daña, aunque sus pines de señal aceptan los niveles de una placa de 5 V. Al enviar consume ráfagas cortas de corriente, así que pon un condensador de 10 µF entre VCC y GND justo en el módulo. Sin él, la radio se reinicia o pierde mensajes. Su conector de 2×4 no cabe en una protoboard, así que va en el Banco y conectas cables a sus pines.
