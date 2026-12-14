<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **VEML7700** es un sensor de luz que mide en lux, desde la luz tenue de una habitación oscura (unos 0,004 lx por cuenta) hasta el sol brillante (unos 120 000 lx). Su fotodiodo tiene un filtro que imita al ojo humano, y un segundo canal blanco ve toda la luz visible.

La placa tiene cinco pines: VIN, 3Vo, GND, SCL y SDA. Su regulador le permite funcionar con 3,3 V o 5 V, y 3Vo es la salida de ese regulador. Siempre responde en la dirección I2C 0x10. La placa elige una ganancia y un tiempo de integración: un tiempo más largo y una ganancia mayor ven luz más tenue.

Va bien para medidores de luz, lámparas para plantas y pantallas que siguen el brillo de una habitación.
