<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **JSN-SR04T** es un sensor de distancia por ultrasonidos resistente al agua. Un transductor sellado en un cable de 2,5 m envía una ráfaga de sonido y escucha su eco con el mismo transductor; una placa de control mide el tiempo. Usa los mismos pines que el HC-SR04: un pulso de 10 µs en **Trig** inicia una medida, y **Echo** se queda en alto durante el viaje de ida y vuelta del sonido.

La placa de control tiene cuatro pines: 5V, Trig, Echo y GND, y funciona de 3 V a 5,5 V. Mide desde unos **25 cm hasta 4,5 m**. A menos de 25 cm el transductor todavía vibra por su propia ráfaga, así que no puede oír el eco: es su zona ciega.

Va bien para el nivel de depósitos de agua, sensores de aparcamiento de coches y robots al aire libre. En un robot en la Arena mide la distancia real hacia delante.
