<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

La **24LC256** es una EEPROM: guarda 32 KB de datos, 32 768 bytes, aunque se apague. Una placa la escribe y la lee por I2C, usando una dirección de dos bytes para cada byte.

Escribe por páginas de 64 bytes. Una escritura que pasa del final de una página vuelve al principio de la misma página. Tras cada escritura el chip está ocupado hasta 5 ms y no responde en el bus, así que el programa tiene que esperar o volver a preguntar.

**A0**, **A1** y **A2** fijan su dirección de 0x50 a 0x57. Mientras **WP** está en HIGH, ignora las escrituras. Funciona de 2,5 V a 5,5 V, y cada byte se puede escribir cerca de un millón de veces.

Se usa para guardar ajustes, récords y lecturas registradas aunque se corte la corriente.
