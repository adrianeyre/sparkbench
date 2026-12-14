<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **74HC4067** es un multiplexor analógico de dieciséis canales, aquí en una pequeña placa. Cuatro líneas de dirección, S0 a S3, eligen uno de los canales C0 a C15 y lo unen a SIG, en cualquier sentido. Así, un pin analógico puede leer dieciséis potenciómetros, deslizadores o sensores, de uno en uno.

La placa tiene los dieciséis pines de canal a lo largo de un borde y SIG, S3, S2, S1, S0, EN, VCC y GND a lo largo del otro. Funciona de 2 a 6 V. EN debe estar en bajo para que cualquier canal esté activo. Cada interruptor tiene unos 70 Ω cuando está activo a 5 V.

Para leer el canal 5, pon S0 en alto, S1 en bajo, S2 en alto y S3 en bajo (5 en binario), y luego lee SIG.
