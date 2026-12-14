<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **brújula tipo QMC5883L** es un magnetómetro de tres ejes. Mide el campo magnético de la Tierra y, con las dos componentes horizontales, una placa puede calcular hacia dónde mira el módulo: su rumbo, desde 0° (norte) pasando por 90° (este).

Va en una placa pequeña con cinco pines: VCC, GND, SCL, SDA y DRDY. Responde en la dirección I2C 0x0D, tiene su propio regulador y resistencias pull-up, así que funciona a 3,3 V o a 5 V, y DRDY se pone en alto mientras hay una lectura nueva lista. Las placas más antiguas llevan el HMC5883L, que responde en 0x1E con otro mapa de registros; la mayoría de los módulos que se venden hoy llevan el QMC5883L.

Sostenlo en horizontal con la flecha X apuntando hacia donde quieras saber el rumbo. Los motores, los imanes y el acero cercanos lo desvían. Sirve para rumbos de robots, brújulas digitales y para encontrar el norte.
