## title

Rectificar y suavizar

## summary

Un generador de funciones oscila en ambos sentidos. Un puente rectificador y un condensador lo convierten en una tensión constante.

## complete

El puente hizo que la oscilación del generador fluyera en un solo sentido, y el condensador rellenó los huecos entre las jorobas. Solo queda un pequeño rizado, así que el LED brilla de forma constante.

## step:add-bridge

La fuente es un **generador de funciones**. Su tensión oscila entre + y − 50 veces por segundo. Añade un **puente rectificador**. Sus dos patas **~** van a los cables rojo y negro. Su pata **+** va a la resistencia.

## step:add-led

Añade el **LED** desde la resistencia hasta la pata **−** del puente, con la pata larga junto a la resistencia. Pulsa **Ejecutar**. Se enciende, pero parpadea un poco, 100 veces por segundo.

## step:add-capacitor

Añade un **condensador electrolítico** entre las patas **+** y **−** del puente. Su pata larga, marcada **+**, va a la pata **+** del puente. Pon su **Capacidad** en 470 µF. Pulsa **Ejecutar**. La tensión ahora se mantiene arriba entre las jorobas.

## hint:needs-generator

La fuente debe ser un generador de funciones. Déjalo como está.

## hint:needs-bridge

Arrastra un puente rectificador desde el cajón **Piezas** hasta la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:ac-not-joined

Las dos patas marcadas con ~ reciben la tensión oscilante: una al cable rojo y otra al cable negro.

## hint:dc-not-to-resistor

La pata + del puente debe compartir columna con la resistencia.

## hint:led-not-in-place

El LED va desde la resistencia hasta la pata − del puente: pata larga junto a la resistencia.

## hint:keep-running

Deja **Ejecutar** funcionando un momento.

## hint:led-dark

El LED sigue apagado. ¿Está del lado correcto?

## hint:needs-capacitor

Arrastra un condensador electrolítico desde el cajón **Piezas** hasta la placa.

## hint:capacitor-not-in-place

El condensador va entre las patas + y − del puente, con su pata + junto a la pata + del puente.

## hint:not-smooth

La tensión aún cae mucho entre las jorobas. ¿Está el condensador en su sitio?

## deeper:ripple

Sin el condensador, la salida del puente cae a nada 100 veces por segundo. El condensador almacena carga en cada pico y la devuelve en los huecos. Un condensador mayor da un rizado menor. Un puente pierde unos 1,4 V, porque dos diodos conducen cada vez.
