## title

Elige un disco piezoeléctrico

## summary

Un disco piezoeléctrico necesita casi nada de corriente. Un temporizador 555 puede mover un tweeter piezoeléctrico o un disco piezoeléctrico grande sin ningún transistor.

## complete

Los dos discos suenan con la salida del temporizador. Un disco piezoeléctrico es un cristal que se curva cuando cambia el voltaje, así que casi no toma corriente. El disco grande tiene más cristal y da una nota más grave y fuerte que el tweeter.

## step:add-piezo

El temporizador 555 está listo. Añade un **disco piezoeléctrico** desde la salida del temporizador (pin 3) hasta el riel −. Un **tweeter piezoeléctrico** es un buen comienzo. Pulsa **Ejecutar**.

## step:add-second

Añade un **disco piezoeléctrico grande** junto al primero, con las patas en las mismas dos columnas. Los dos discos comparten la señal del temporizador. Pulsa **Ejecutar**.

## hint:needs-piezo

Arrastra un **disco piezoeléctrico**, como un tweeter piezoeléctrico, desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:piezo-not-on-output

La pata + del disco debe compartir columna con el pin 3 del temporizador.

## hint:piezo-not-to-minus

La pata − del disco debe ir al riel −.

## hint:keep-running

Deja el Circuito en marcha un poco más.

## hint:no-sound

El disco nunca recibe un voltaje alto. Comprueba que está en el pin 3.

## hint:stuck-on

El voltaje del disco nunca baja. Comprueba el condensador del temporizador.

## hint:needs-second

Arrastra un segundo **disco piezoeléctrico** desde el cajón **Piezas**.

## hint:discs-not-parallel

Los dos discos deben compartir las mismas dos columnas.

## hint:second-not-to-minus

La pata − del segundo disco también debe llegar al riel −.

## deeper:a-tiny-capacitor

Un disco piezoeléctrico actúa como un pequeño condensador que además se curva. El disco grande tiene unos 60 nF y el tweeter menos. El 555 carga y vacía esa capacidad, así que solo circula una corriente diminuta. Por eso no hace falta ningún transistor.
