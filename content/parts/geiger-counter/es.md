<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **contador Geiger** cuenta la radiación ionizante. Su largo tubo Geiger-Müller de cristal está lleno de gas a 400 V: cada partícula que lo atraviesa provoca una diminuta avalancha de corriente, que la placa convierte en un clic de su zumbador, un parpadeo de su LED y un pulso en su salida.

Su tira de tres pines tiene GND, 5V y VIN. A pesar de su nombre, VIN es la salida: con una resistencia pull-up, baja durante unos 100 µs por cada cuenta. Conéctalo a un pin de la placa y cuenta los flancos de bajada con una interrupción. Las cuentas llegan al azar: unas 151,5 por minuto por cada µSv/h, así que la radiación de fondo (unos 0,1 µSv/h) da unas 15 por minuto.

Ajusta el **Nivel de radiación** en µSv/h durante una ejecución.
