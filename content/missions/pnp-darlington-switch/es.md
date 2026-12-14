## title

Interruptor con Darlington PNP

## summary

Un Darlington PNP conmuta en el lado +. Tira de su base hacia abajo y fluye una gran corriente.

## complete

Tu interruptor Darlington funciona. La base se mantiene en alto, así que el LED empieza apagado. El pulsador tira de la base hacia abajo y la enorme ganancia del Darlington deja pasar unos 15 mA por el LED. Un TIP127 o el Darlington PNP sencillo harían este trabajo.

## step:add-darlington

Añade un **Transistor Darlington PNP**. Un **TIP127** es un buen comienzo. El **Darlington PNP** sencillo también sirve. Su emisor (E) va al cable rojo. Su base (B) va entre las dos resistencias de 10 kΩ. Su colector (C) va junto a la resistencia del LED. Pulsa **Ejecutar**. El LED sigue apagado.

## step:add-button

Añade un **pulsador** desde la resistencia de 10 kΩ inferior hasta el cable negro. Pulsa **Ejecutar** y mantenlo con **Mantener pulsado**. La base se tira hacia abajo y el LED se enciende.

## hint:needs-darlington

Arrastra un transistor Darlington PNP del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:emitter-not-to-plus

El emisor (E) de un PNP va a +. Ponlo en la columna del cable rojo.

## hint:base-not-to-divider

La base (B) debe compartir columna con el punto entre las dos resistencias de 10 kΩ.

## hint:collector-not-to-led

El colector (C) debe compartir columna con la resistencia del LED.

## hint:led-on-too-soon

El LED está encendido antes de pulsar el pulsador. Comprueba las patas: emisor a +, base entre las dos resistencias.

## hint:needs-button

Arrastra un pulsador del cajón de **Piezas**.

## hint:led-current

La corriente del LED aún no es correcta.

## hint:led-off

El LED está apagado. Mantén el pulsador con **Mantener pulsado**.

## deeper:mirror

Un Darlington PNP es el espejo de uno NPN: un TIP127 forma pareja con un TIP122. Ambos soportan hasta 5 A, y ambos necesitan unos 1,4 V entre el emisor y la base para encenderse.
