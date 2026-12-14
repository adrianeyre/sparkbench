<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MPU6050** es un sensor de movimiento de seis ejes: un acelerómetro de tres ejes, que siente hacia dónde tira la gravedad y por tanto cuánto está inclinada la placa, y un giroscopio de tres ejes, que mide a qué velocidad gira. También tiene un sensor de temperatura, y lo envía todo a una placa por I2C.

Va en una placa pequeña azul con ocho pines: VCC, GND, SCL, SDA, XDA, XCL, AD0 e INT. La placa tiene su propio regulador de 3,3 V y resistencias pull-up, así que funciona a 3,3 V o a 5 V. Deja AD0 al aire o en bajo y responde en la dirección 0x68; pon AD0 en alto y responde en la 0x69, así que dos pueden compartir un bus. INT se pone en alto cuando el chip tiene novedades para la placa, como un movimiento brusco. XDA y XCL son para un segundo sensor que rara vez usarás.

El chip se despierta dormido: el begin() de una biblioteca lo despierta. Su acelerómetro lee hasta ±2 g por defecto, y su giroscopio hasta ±250 °/s. Sirve para robots equilibristas, niveles de burbuja, mandos por gestos y cuentapasos.
