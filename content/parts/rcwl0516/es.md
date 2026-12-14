<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **RCWL-0516** es un sensor de movimiento por radar de microondas. Emite una señal de radio débil a unos 3 GHz y escucha el diminuto cambio de frecuencia que causa una persona al moverse. Ve a través de paredes finas, plástico y madera, así que se puede esconder dentro de una caja.

Va en una placa verde alargada con cinco pines: 3V3, GND, OUT, VIN y CDS. Aliméntalo por VIN con 4 a 28 V; el pin 3V3 da los 3,3 V propios de la placa para una carga pequeña. OUT se pone en alto, a 3,3 V, cuando ve movimiento, y sigue en alto unos 2 s después de que el movimiento pare. Pon CDS en bajo para apagar la detección, como hace de día un sensor de luz colocado ahí.

Llega a unos 7 m y no puede saber a qué distancia está el movimiento. Sirve para sensores de movimiento ocultos, luces automáticas y alarmas.
