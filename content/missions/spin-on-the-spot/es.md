<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Gira sin moverte

## summary

Haz girar una rueda hacia delante y la otra hacia atrás, y el robot da vueltas en el sitio.

## complete

Tu robot dio vueltas en el sitio. Sus ruedas giraron a la misma velocidad pero en sentidos opuestos, así que su centro se quedó quieto. Así gira un robot con dos ruedas motrices sin desplazarse.

## step:join-enables

El controlador de motor solo funciona cuando sus pines de **activación** (enable) están en HIGH. La placa pone sus pines 5 y 6 en HIGH. Añade dos Cables: uno del pin 5 de la placa al pin 1 del controlador, y otro del pin 6 al pin 9 del controlador.

## step:spin

Abre la **Arena** y pulsa **Ejecutar**. La rueda izquierda gira hacia atrás y la derecha hacia delante. Mira cómo el robot da al menos una vuelta completa sin alejarse.

## tip:spin

Elige **Arena** encima del Banco y pulsa **Ejecutar**. Si ejecutas en el Banco, el robot está levantado sobre un soporte y no puede moverse. Si te pasa, pulsa **Reiniciar** y vuelve a ejecutar en la Arena.

## hint:left-enable-missing

Une el pin 5 de la placa al pin 1 del controlador, donde lo muestra la pista fantasma.

## hint:right-enable-missing

Une el pin 6 de la placa al pin 9 del controlador, donde lo muestra la pista fantasma.

## hint:not-spinning

El robot todavía no ha dado una vuelta completa. Comprueba que ejecutaste en la Arena y que los dos Cables de activación están puestos.

## hint:wandered-off

El robot se alejó en vez de girar en el sitio. Las dos ruedas deben girar a la misma velocidad, en sentidos opuestos.

## deeper:turn-radius

Cuando las dos ruedas van en el mismo sentido a distinta velocidad, el robot avanza haciendo una curva. Cuanto mayor es la diferencia, más cerrada es la curva. Cuando las velocidades son iguales y opuestas, la curva se reduce a un punto: el centro del eje. Eso es girar en el sitio.
