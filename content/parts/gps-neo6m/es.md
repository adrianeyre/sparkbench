<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo GPS NEO-6M** calcula dónde está con las señales de los satélites que tiene encima. Una vez por segundo envía lo que sabe en líneas de texto llamadas frases NMEA por serie a 9600 baudios: la hora, la fecha, la latitud y la longitud, y cuántos satélites ve. Cada frase empieza con `$` y termina con una suma de comprobación, por ejemplo `$GPRMC,093000.00,A,5130.04200,N,…`.

Va en una placa pequeña con una antena de parche cuadrada de color canela, que debe mirar al cielo. Conecta su TX al RX de la placa (y su RX al TX de la placa si quieres enviarle ajustes), y une las masas. Una biblioteca como TinyGPS++ en C o micropyGPS en Python lee las frases por ti.

En el simulador eliges dónde está con los Estímulos **Latitud** y **Longitud**, y cuántos satélites ve. Hasta que **Posición por satélite** esté activo (y vea al menos tres), envía la hora pero no la ubicación, como hace uno real dentro de casa.

Sirve para rastreadores, mapas, velocímetros y relojes que se ponen en hora solos con los satélites.
