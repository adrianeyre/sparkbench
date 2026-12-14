<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **TSL2561** es un sensor de luz que mide en lux, la unidad de lo brillante que nos parece la luz a las personas. Dentro hay dos fotodiodos: uno ve la luz visible y la infrarroja, el otro solo la infrarroja. Al restar uno del otro queda la luz que ve el ojo, así que lee bien tanto con luz del sol como con bombillas o LED.

La pequeña placa tiene seis pines: VCC, GND, SCL, SDA, ADDR e INT. No tiene regulador, así que necesita **3,3 V**: con 5 V se daña. ADDR elige su dirección I2C: conectado a GND es 0x29, al aire es 0x39 y conectado a VCC es 0x49, así que hasta tres pueden compartir un bus. INT se pone en bajo cuando la luz sale de un intervalo que fija la placa.

Va bien para medidores de luz, lámparas que se encienden al anochecer y pantallas que se atenúan en la oscuridad.
