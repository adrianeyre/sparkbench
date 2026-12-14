<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **74HC595** es un registro de desplazamiento con latch (cerrojo): un chip de 16 pines que convierte tres pines en ocho salidas. Le envías un byte bit a bit. Cada flanco de subida en el pin de reloj (SRCLK) mete el pin de datos (SER), y un flanco de subida en el pin de latch (RCLK) copia los ocho bits a la vez a las salidas QA a QH.

Output enable (OE) tiene que estar en bajo para que las salidas funcionen. QH' pasa los bits a un segundo 595, así que puedes encadenarlos.

En el shield de motores guarda los ocho bits de dirección de los cuatro motores, que la biblioteca `AFMotor` pone usando los pines 8, 4 y 12.
