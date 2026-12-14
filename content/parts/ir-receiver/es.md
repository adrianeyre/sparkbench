<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **receptor IR** capta la luz infrarroja (IR) invisible de un mando a distancia. Solo escucha la luz que parpadea 38 000 veces por segundo (38 kHz), así que la luz solar y las lámparas no lo engañan. Elimina el parpadeo y te da solo el patrón de ráfagas.

Es una pequeña cúpula negra con tres patas. Con la cúpula hacia ti, las patas son OUT, GND y VCC, en ese orden. Funciona de 2,7 V a 5,5 V. OUT está en ALTO y pasa a BAJO mientras dura cada ráfaga, así que es **activo en bajo**.

Un mando envía un **mensaje IR** en código NEC. Empieza con una ráfaga de 9 ms y una pausa de 4,5 ms. Luego vienen 32 bits: la dirección, la dirección invertida, el comando y el comando invertido. Pausas cortas entre ráfagas significan 0 y pausas largas significan 1. Mientras se mantiene una tecla, el mando envía en su lugar un código corto de repetición.

En el Banco, todo receptor IR que no esté tapado oye todos los mensajes IR, así que no hace falta apuntar nada. Marca su ajuste **Tapado** para poner una mano encima: entonces no oye nada.

Úsalo para controlar lámparas, robots y menús con un mando, o para que una placa envíe mensajes a otra con un LED infrarrojo.
