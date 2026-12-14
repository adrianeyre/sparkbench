<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **23LC1024** es un chip de memoria: 1 Mbit de RAM estática, que son 131072 bytes. Una placa guarda bytes en él y los vuelve a leer por SPI. Como toda RAM, lo olvida todo cuando se corta la alimentación.

Es un chip de 8 pines que funciona de 2,5 V a 5,5 V. CS, SCK, SI y SO son sus pines SPI. **HOLD** tiene que estar conectado a HIGH, o el chip se pausa e ignora el reloj. Para escribir, pon CS en LOW y envía 0x02, una dirección de tres bytes y luego los datos. Para leer, envía 0x03 y la dirección, y sigue dando pulsos de reloj para recibir los bytes. En su modo secuencial habitual la dirección avanza sola, así que un bloque largo de bytes entra en un solo mensaje.

Da a una placa pequeña mucha más memoria de la que tiene dentro, para muestras de sonido, búferes de pantalla o un registro de lecturas.
