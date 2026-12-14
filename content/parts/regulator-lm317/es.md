<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **LM317** es un regulador que puedes ajustar. Mantiene 1,25 V entre sus patas OUT y ADJ. Dos resistencias fijan la tensión que obtienes.

Pon R1, de unos 240 Ω, de OUT a ADJ. Pon R2 de ADJ a tierra. Entonces OUT es 1,25 V por (1 + R2 / R1). Con R2 de 720 Ω obtienes 5 V.

La entrada tiene que estar unos 2 V por encima de la salida. Si no, la salida baja. El chip también limita su corriente a unos 2 A. Si se calienta demasiado, se frena él solo hasta que se enfría.

Sus patas son ADJ, OUT e IN, que no es el orden de un 7805. Lo usarás para una fuente de laboratorio que puedes subir y bajar.
