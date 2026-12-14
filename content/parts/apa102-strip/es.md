<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **tira de LED APA102** es una fila de LED de color, cada uno con su propio chip diminuto. A diferencia de una tira estilo WS2812B, tiene dos cables de entrada: **CI**, un reloj, y **DI**, los datos. Eso la hace SPI: cada bit se lee cuando el reloj marca un tic, así que la temporización no tiene que ser exacta y los LED se pueden actualizar muy rápido.

Una trama empieza con 32 bits a cero. Luego cada LED toma 32 bits: un brillo de 0 a 31, y después azul, verde y rojo. El primer LED se queda con la primera trama y pasa el resto.

Las tiras largas consumen mucha corriente, así que dales su propia alimentación de 5 V y une su tierra con la de la placa.

Se usa para efectos de luz rápidos y pantallas de persistencia de visión.
