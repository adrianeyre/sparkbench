## title

Interruptor Darlington NPN

## summary

Un transistor Darlington lleva dos transistores en una sola caja. Usa uno para encender un LED desde un pulsador.

## complete

Tu interruptor Darlington funciona. Dos transistores en una caja dan una ganancia enorme, así que una corriente de base pequeña enciende el LED. Un MPSA13, un TIP122 o el Darlington NPN normal harían este trabajo. Un Darlington necesita unos 1,4 V en la base y nunca se enciende del todo.

## step:add-darlington

Añade un **transistor Darlington NPN**. Un **MPSA13** es un buen comienzo. Un **TIP122** o el **Darlington NPN** normal también sirven. Su emisor (E) va al cable negro. Su base (B) va junto a la resistencia de 10 kΩ. Su colector (C) va junto a la pata corta del LED.

## step:add-button

Añade un **pulsador** desde el cable rojo hasta la resistencia de 10 kΩ. Pulsa **Ejecutar** y mantenlo con **Mantener pulsado**. El LED se enciende.

## hint:needs-darlington

Arrastra un transistor Darlington NPN del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:emitter-not-to-minus

El emisor (E) debe compartir columna con el cable negro, para que se una a −.

## hint:base-not-to-resistor

La base (B, la pata del medio) debe compartir columna con la resistencia de 10 kΩ.

## hint:collector-not-to-led

El colector (C) debe compartir columna con la pata corta del LED.

## hint:needs-button

Arrastra un pulsador del cajón de **Piezas**.

## hint:led-current

La corriente del LED aún no es correcta.

## hint:led-off

El LED está apagado. Mantén el pulsador con **Mantener pulsado**. Comprueba que el pulsador une el cable rojo con la resistencia de 10 kΩ.

## deeper:gain

Un Darlington tiene una ganancia de miles, así que puede conmutar una carga grande con una corriente diminuta. El precio es tensión: dos caídas base–emisor, unos 1,4 V. El TIP122 también tiene resistencias pequeñas dentro, así que necesita más corriente de base que un MPSA13. Por eso esta Misión usa 10 kΩ y no 1 MΩ. El TIP122 puede llevar 5 A.
