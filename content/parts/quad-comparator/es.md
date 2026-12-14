<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **LM339** contiene cuatro comparadores en un chip. Un comparador comprueba cuál de sus dos entradas tiene mayor tensión y cambia su salida para decirlo.

Es un chip de 14 pines con una muesca o un punto que marca el pin 1. El pin 3 va a la alimentación positiva y el pin 12 a tierra. Sus salidas son de colector abierto: pueden tirar hacia tierra pero no empujar hacia arriba. Cada salida necesita una resistencia pull-up a la alimentación para dar un alto.

Úsalo para hacer detectores de ventana que notan cuando una tensión es demasiado alta o baja, y medidores de nivel con LED.
