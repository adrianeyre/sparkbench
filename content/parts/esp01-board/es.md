<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo estilo ESP-01** es una placa diminuta que es poco más que un chip Wi-Fi ESP8266, su memoria flash y una antena impresa en cobre. Funciona a 3,3 V y tiene solo ocho pines en dos filas: 3.3 V, GND, RST, CH_PD, TX, RX, GPIO 0 y GPIO 2.

No tiene conector USB, ni regulador de tensión, ni circuito de reinicio propio. Conecta CH_PD (habilitación del chip) a 3,3 V, o nunca arrancará, y nunca le des 5 V. Su LED azul está en el pin TX y se enciende cuando ese pin está en bajo. Dos filas de pines tan juntas no caben en un protoboard, así que se coloca en el Banco y conectas cada pin con un cable.

Úsalo para añadir Wi-Fi a un aparato pequeño: un pulsador en GPIO 0 o un LED en GPIO 2 que informa a la red, programado en C. En Sparkbench la red es una red simulada dentro de tu navegador.
