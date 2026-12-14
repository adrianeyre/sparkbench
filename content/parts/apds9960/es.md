<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **APDS-9960** son tres sensores en un paquete pequeño. Dice lo cerca que está algo (un número de proximidad de 0, lejos, a 255, muy cerca), lee luz roja, verde, azul y clara, y ve cuando una mano se desliza arriba, abajo, a la izquierda o a la derecha. Habla con una placa por I2C en la dirección 0x39.

Va en una pequeña placa morada con un paquete oscuro alargado con dos ventanas: una para un LED infrarrojo y otra para los sensores. Su pin INT baja cuando ocurre algo, como un gesto o una mano que se acerca. Funciona solo con 3,3 V: 5 V en VCC lo dañan.

Va bien para interruptores sin contacto, lámparas a las que saludas con la mano y móviles que apagan la pantalla al acercarlos a la oreja.
