## title

Cambia el intermitente 555

## summary

Cuatro chips 555 distintos hacen el mismo trabajo. Usa cualquiera para hacer parpadear un LED.

## complete

Tu LED parpadea. El temporizador carga el condensador a través de las dos resistencias, luego lo descarga a través de una, y la salida cambia cada vez. Un 555, un ICM7555, un TLC555 o un LMC555 harían este trabajo. Los CMOS necesitan mucha menos corriente.

## step:add-timer

Dos resistencias y un condensador están listos para el temporizador. Añade un **temporizador 555**. Un **555** normal es un buen comienzo. Un **ICM7555**, **TLC555** o **LMC555** también sirve. El pin 1 va al cable negro. Los pines 4 y 8 van al cable rojo. Los pines 2 y 6 van junto a la pata + del condensador.

## step:add-led

Añade un **LED** desde la resistencia de 470 Ω de la salida del temporizador (pin 3) hasta el cable negro. Su pata larga mira hacia la resistencia. Pulsa **Ejecutar** y míralo parpadear unos segundos.

## hint:needs-timer

Arrastra un temporizador 555 desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:no-power

El pin 8 debe compartir columna con el cable rojo.

## hint:no-ground

El pin 1 debe compartir columna con el cable negro.

## hint:threshold-not-on-capacitor

El pin 6 (umbral) debe compartir columna con la pata + del condensador.

## hint:trigger-not-on-threshold

El pin 2 (disparo) debe unirse al pin 6 (umbral) con un Cable.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:led-not-on-output

El LED debe formar una cadena con la resistencia de 470 Ω, desde la salida del temporizador (pin 3) hasta el cable negro. Su pata larga va junto a la resistencia.

## hint:keep-running

Déjalo funcionando un par de segundos para que lo veas parpadear.

## hint:never-on

El LED no se ha encendido. Comprueba que su pata larga esté junto a la resistencia.

## hint:never-off

El LED se queda encendido. Revisa el condensador y que los pines 2 y 6 estén unidos.

## deeper:cmos-timers

El 555 normal es un chip bipolar. El ICM7555, el TLC555 y el LMC555 son CMOS. Fijan los mismos tiempos, con las mismas matemáticas:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Aquí es 1,44 ÷ (21 000 × 0,00001), unos 6,9 parpadeos por segundo. Los chips CMOS consumen corrientes diminutas, así que pueden usar resistencias enormes y condensadores pequeños para tiempos lentos. Además, sus salidas llegan hasta la tensión de alimentación.
