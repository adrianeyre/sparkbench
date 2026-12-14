<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **controlador de motor paso a paso DRV8825** funciona como el A4988: los pulsos en STEP mueven un motor paso a paso bipolar y DIR fija el sentido. Admite hasta 45 V y puede dividir cada paso en 32 micropasos.

Genera su propia alimentación lógica a partir de la del motor, así que no tiene pin VDD. M0, M1 y M2 eligen el tamaño del micropaso, y el pin FLT baja si el chip se apaga.

Se usa donde un motor paso a paso necesita más tensión o un movimiento más suave.
