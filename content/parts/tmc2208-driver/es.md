<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **TMC2208** es un controlador de motor paso a paso casi silencioso. Cabe en el mismo zócalo StepStick que un A4988.

VIO recibe los 3,3 V o 5 V de la placa. VM recibe la alimentación del motor, hasta 36 V. EN en bajo lo enciende.

Cada pulso en STEP mueve el motor un micropaso. DIR fija el sentido de giro.

MS1 y MS2 eligen 8, 2, 4 o 16 micropasos por cada paso. Con los dos en bajo, usa 8.
