<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **DS1307** es un reloj de tiempo real: un chip que cuenta segundos, minutos, horas, días, meses y años, y le dice a una placa la fecha y la hora por I2C en la dirección 0x68. El reloj de una placa empieza de cero cada vez que se enciende. Este sigue contando.

Va en una placa pequeña azul con un soporte para una pila de botón CR2032. Mientras la placa tiene corriente, el reloj funciona con VCC. Cuando se va la corriente, sigue con la pila, así que la hora sigue siendo correcta al volver a encender. Quita la pila (desactiva **Pila de botón puesta**) y la hora se pierde en cada corte: el reloj vuelve a empezar, parado, el 1 de enero de 2000, hasta que un Programa lo ajusta.

En el simulador el reloj empieza con la fecha y la hora reales cuando empieza la Ejecución, y cuenta a la velocidad de la Ejecución. Su Pin SQW puede dar una onda cuadrada, de 1 Hz para unos dos puntos que parpadean en la esfera de un reloj. Necesita unos 5 V: por debajo de 1,25 veces la tensión de su pila de 3 V (unos 3,75 V) pasa a la pila y deja de responder, así que una fuente de 3,3 V no basta.

Sirve para relojes, temporizadores y registradores de datos que deben recordar la hora desenchufados.
