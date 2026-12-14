<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **secuenciador de pasos** toca un patrón de ocho notas, una cada vez. Cada vez que su pin CLK (reloj) pasa a alto, avanza a la siguiente nota. Después de la octava nota vuelve a empezar.

Tiene tres pines: VCC y GND para la alimentación, y CLK. La velocidad del patrón depende de lo rápido que pulses CLK. Un temporizador 555 funcionando como generador de pulsos es una buena forma de marcarle el ritmo y tocar un bucle constante.

Los secuenciadores de pasos se usan en la música electrónica para tocar bucles que se repiten, líneas de bajo y arpegios, que son las notas de un acorde tocadas una tras otra.
