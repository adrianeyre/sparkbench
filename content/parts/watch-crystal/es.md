<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **cristal de reloj** es un diminuto cristal de cuarzo en un fino tubo metálico. Vibra 32 768 veces por segundo. Ese número es 2 multiplicado por sí mismo 15 veces, así que un contador que lo divide a la mitad 15 veces hace tic exactamente una vez por segundo.

Por eso lo usan los relojes. Es demasiado lento para el oscilador de cristal principal de un microcontrolador, que necesita 0,4 MHz o más.

Con una puerta NOT, una resistencia de realimentación y dos condensadores pequeños forma un **oscilador Pierce**: la salida de la puerta se convierte en una onda cuadrada a la frecuencia del cristal.
