<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **ADXL345** es un acelerómetro de tres ejes. Siente hacia dónde tira la gravedad, así que una placa puede saber cuánto está inclinada, y puede detectar por sí solo un golpecito o un doble golpecito y activar un pin de interrupción.

Va en una placa pequeña con ocho pines: GND, VCC, CS, INT1, INT2, SDO, SDA y SCL. Con CS en alto (el módulo lo sube) habla I2C: con SDO en bajo o al aire responde en la dirección 0x53, y con SDO en alto en la 0x1D. Pon CS en bajo y habla SPI, con SDA como entrada de datos, SDO como salida de datos y SCL como reloj.

Su rango es de ±2 g, ±4 g, ±8 g o ±16 g, y en modo de resolución completa cada paso es de unos 4 mg. Sirve para alarmas de inclinación, controles por golpecitos, niveles de burbuja y detectores de caídas.
