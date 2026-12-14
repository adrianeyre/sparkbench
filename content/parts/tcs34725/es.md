<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **TCS34725** es un sensor de color. Detrás de su diminuta ventana hay fotodiodos con filtros rojo, verde y azul y uno sin filtro (claro). Cuenta la luz que recibe cada uno y envía los cuatro recuentos a una placa por I2C, en la dirección 0x29.

Está en una pequeña placa con un LED blanco junto al sensor. El LED ilumina lo que pones delante, para que los colores se lean igual en una caja oscura; tira del pin del LED hacia abajo para apagarlo. Puedes fijar la ganancia (1×, 4×, 16× o 60×) y cuánto tiempo recoge luz (de 2,4 ms a 614 ms). Su pin INT puede pasar a bajo cuando la luz sale de un rango que fijes.

Sirve para clasificadores de color, juegos de emparejar colores y lámparas que copian el color de una tarjeta.
