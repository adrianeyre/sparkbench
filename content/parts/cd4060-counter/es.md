<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **CD4060** es un contador con su propio reloj. Añade dos resistencias y un condensador y hace tic él solo.

Pon una resistencia de φŌ (pin 10) a un punto de unión, un condensador de φO (pin 9) al mismo punto, y una resistencia mayor de ahí a φI (pin 11). Hace tic a aproximadamente 1 ÷ (2,2 × R × C).

Cada salida hace tic a la mitad de velocidad que la anterior. Q4 es el reloj ÷ 16, y Q14 es ÷ 16 384. Así un tic rápido se convierte en un parpadeo lento, o en un temporizador largo.

Un alto en MR para el reloj y pone la cuenta a 0. Es un chip CMOS que funciona de 3 V a 15 V.
