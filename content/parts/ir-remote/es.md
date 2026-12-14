<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **mando IR** es un pequeño mando a distancia de mano con 21 teclas. Una pila de botón dentro lo alimenta, y un LED infrarrojo en la punta envía la luz. Está en el Banco junto al protoboard, sin nada que cablear.

Mantén una tecla durante una ejecución y el mando envía el **mensaje IR** de esa tecla en código NEC. El mensaje lleva el ajuste **Dirección** del mando (0 salvo que lo cambies) y el comando de la tecla. Si sigues manteniéndola, envía un código corto de repetición cada 108 ms, hasta que sueltes. Todo receptor IR que no esté tapado lo oye.

Puedes hacer clic o tocar las teclas, o usar el teclado mientras el mando está seleccionado. Los dígitos son 0 a 9, y las otras teclas tienen letras: pasa el cursor sobre una tecla para ver su atajo.

Cada tecla envía su propio número de comando, igual que un mando común de kit. Power es 0x45, Mode 0x46 y Mute 0x47. Bajar volumen es 0x44, Arriba 0x40 y Subir volumen 0x43. Izquierda es 0x07, OK 0x15 y Derecha 0x09. Abajo es 0x19 y Atrás 0x0D. Los dígitos son 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 y 9 = 0x4A.

Úsalo para elegir colores en una lámpara, dirigir un robot o moverte por un menú en una pantalla.
