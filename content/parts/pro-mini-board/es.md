<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo Pro Mini** es una placa diminuta construida alrededor del ATmega328P, el mismo chip que la placa estilo Uno, pero sin conector USB ni chip USB-serie. Así es pequeña y barata para montajes en los que la placa se queda dentro.

Para subir un programa o usar el monitor serie, conecta un **adaptador USB-serie** a su tira de programación de seis pines: el TXD del adaptador al RXI de la placa, su RXD al TXO de la placa, y GND con GND. Sin adaptador, el texto serie de la placa no llega a ninguna parte.

Aliméntala con 5 V o 3,3 V estables en VCC, o con 6–12 V en RAW a través de su propio regulador. Su ajuste elige 5 V o 3,3 V. Más de 5,5 V en VCC, más de 12 V en RAW o la alimentación al revés la dañan.
