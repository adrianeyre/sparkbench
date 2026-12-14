<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ESC** (controlador electrónico de velocidad) mueve un motor sin escobillas con una batería.

Recibe pulsos de servo, así que usa la biblioteca Servo. Un pulso de 1 ms es parado, y 2 ms es velocidad máxima.

Al encenderse, toca tres notas que suben. Luego espera un pulso de parada antes de ponerse en marcha. Esto se llama armado. Si ve primero la velocidad máxima, pita y se queda apagado.

Su cable de 5V es un BEC: una alimentación de 5 V que puede alimentar tu placa.
