<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **PCF8574** da a una placa ocho pines más, **P0** a **P7**, por I2C. La placa escribe un byte para fijar los ocho a la vez y lee un byte para verlos todos.

Un pin puesto a 0 tira con fuerza a masa, así que puede absorber la corriente de un LED conectado a la alimentación. Un pin puesto a 1 es solo un pull-up débil, así que un botón a masa puede ponerlo en bajo, y la placa lo lee como entrada. Por eso cada pin empieza en 1 y por eso los LED conectados se encienden cuando el pin es 0.

**A0**, **A1** y **A2** fijan su dirección de 0x20 a 0x27, así que ocho pueden compartir un bus. **INT** baja cuando cambia una entrada, hasta que la placa lee los pines. Funciona de 2,5 V a 6 V.

Es el chip de la mochila que hay detrás de la mayoría de las pantallas LCD de caracteres, y se usa para botones, LED y teclados extra.
