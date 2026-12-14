<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **shield de LCD con teclado** es un Shield con un LCD de caracteres de 16x2 y cinco botones: SELECT, LEFT, UP, DOWN y RIGHT. Se encaja encima de una placa de estilo Uno o Mega, así que tienes una pantalla y un teclado de menú sin cablear nada.

El LCD usa los pines 8 (RS), 9 (E) y del 4 al 7 (D4 a D7), así que en C escribes `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Un pequeño trimmer ajusta el contraste.

Los cinco botones comparten un pin, A0. Cada botón une A0 a tierra en un punto distinto de una cadena de resistencias (una escalera de resistencias), así que cada uno da una tensión distinta. `analogRead(A0)` lee unos 0 para RIGHT, 145 para UP, 329 para DOWN, 505 para LEFT, 741 para SELECT y 1023 para ninguno. Tu programa comprueba en qué intervalo cae el número.
