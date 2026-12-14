## title

Barrer con un servo de aficionado

## summary

Un servo de aficionado gira hasta un ángulo. Un pequeño MG90S o un gran MG996R hacen el mismo trabajo desde un cable de señal.

## complete

El servo oscila a 0° y luego a 180°. La placa envía un pulso cada 20 ms, y el ancho del pulso fija el ángulo. Un servo pequeño como el MG90S y uno potente como el MG996R usan los mismos tres cables. El grande solo toma más corriente.

## step:add-servo

Añade un **servo de aficionado**. Un **microservo MG90S** es un buen comienzo; un **servo MG996R** o un **servo** normal también sirve. Su pata de señal va al pin 9 de la placa. Su pata de alimentación va junto al cable rojo y su pata de tierra junto al cable negro.

## step:run-it

Pulsa **Ejecutar**. El servo oscila de un extremo a otro, una vez por segundo. Selecciónalo para ver la corriente que toma.

## tip:run-it

Pulsa **Ejecutar**. El servo oscila a 0°, espera y luego oscila a 180°.

## hint:needs-servo

Arrastra un **servo de aficionado**, como el microservo MG90S, desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:signal-not-on-pin

La pata de señal del servo debe compartir columna con el pin 9 de la placa.

## hint:power-not-to-plus

La pata de alimentación del servo debe compartir columna con el cable rojo.

## hint:ground-not-to-minus

La pata de tierra del servo debe compartir columna con el cable negro.

## hint:servo-current

El servo aún no toma la corriente correcta.

## hint:servo-still

El servo no recibe alimentación. Revisa sus tres patas.

## hint:program-silent

Pulsa **Ejecutar** y espera un momento a que el Programa llegue al otro extremo.

## deeper:pulse-width

Un servo de aficionado espera un pulso cada 20 ms. Un pulso de 0,6 ms significa 0°, 1,5 ms significa el centro y 2,4 ms significa 180°. Por dentro, un pequeño motor gira hasta que un sensor dice que ha llegado a ese ángulo.

## deeper:big-and-small

El MG90S es un servo pequeño con engranajes de plástico o metal. El MG996R es más grande y más fuerte. Un servo grande puede tomar más de un amperio cuando empuja fuerte, así que dale su propia alimentación y no el Pin de 5 V de la placa.
