<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **GP2Y0A21** es un sensor de distancia por infrarrojos. Una ventana emite un haz infrarrojo; la otra ve dónde cae el punto reflejado, y el ángulo le dice a qué distancia está el objeto. Lo convierte en una tensión en Vo: unos 0,4 V a 80 cm, que sube a unos 2,3 V a 10 cm y hasta su máximo de unos 3,1 V a 7 cm.

La curva no es una recta: la tensión sigue más o menos uno entre la distancia, así que una placa la vuelve a convertir en centímetros con una fórmula o una tabla. Su rango de medida es de 10 a 80 cm. A menos de unos 7 cm la tensión vuelve a bajar, así que un objeto muy cercano se lee como si estuviera más lejos. Mantén las cosas fuera de ese rango, o monta el sensor un poco hacia atrás del borde de tu robot.

Tiene tres pines, Vo, GND y VCC, y funciona con unos 5 V. Lee Vo con analogRead. Sirve para detectar obstáculos en un robot, seguir paredes y grifos automáticos.
