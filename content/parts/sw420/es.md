<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **SW-420** es un módulo sensor de vibración. Su sensor es una latita diminuta con un muelle dentro: cuando el módulo está quieto, el muelle toca el contacto y el interruptor está cerrado; cuando se sacude, el contacto se rompe una y otra vez. Un comparador de la placa compara eso con el potenciómetro azul de sensibilidad.

Tiene tres pines: VCC, GND y DO. Funciona de 3,3 V a 5 V. DO está en bajo mientras el módulo está quieto y sube cuando se sacude con más fuerza de la que fija el potenciómetro; la luz verde se enciende cuando DO está en bajo. Gira el potenciómetro para hacerlo más o menos sensible.

Le dice a una placa que algo se sacudió, no cuánto. Sirve para alarmas de golpes, monitores de lavadora y alarmas antirrobo.
