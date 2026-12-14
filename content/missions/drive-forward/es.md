<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Avanza hacia delante

## summary

Añade el controlador de motor a un robot y míralo avanzar hasta una zona de meta en la Arena.

## complete

Tu robot avanzó hasta la zona de meta. Las dos ruedas giraron hacia delante a la misma velocidad, así que fue en línea recta. Por el camino, su cabeza miró a la izquierda y a la derecha.

## step:add-driver

El robot necesita un **controlador de motor** entre la placa y sus motores. Un pin de la placa no puede dar a un motor suficiente corriente, pero el controlador sí. Pon el chip del controlador de motor sobre el centro de la protoboard. Sus Cables ya están puestos.

## step:drive

Abre la **Arena** y pulsa **Ejecutar**. El robot avanza durante dos segundos. Debe pararse en la zona de meta verde y mirar a la izquierda y a la derecha por el camino.

## tip:drive

Elige **Arena** encima del Banco y pulsa **Ejecutar**. Si ejecutas en el Banco, el robot está levantado sobre un soporte y no puede moverse. Si te pasa, pulsa **Reiniciar** y vuelve a ejecutar en la Arena.

## hint:needs-driver

Añade el chip del controlador de motor desde el cajón de piezas.

## hint:left-motor-not-on-driver

El Cable del motor izquierdo debe llegar al pin 3 del controlador. Pon el chip donde lo muestra la pista fantasma.

## hint:right-motor-not-on-driver

El Cable del motor derecho debe llegar al pin 11 del controlador. Pon el chip donde lo muestra la pista fantasma.

## hint:driver-not-on-board

El pin 2 del controlador debe unirse al pin 4 de la placa. Pon el chip donde lo muestra la pista fantasma.

## hint:missed-goal

El robot no llegó a la zona de meta. Comprueba que ejecutaste en la Arena y que las dos ruedas giran hacia delante.

## hint:head-still

La cabeza no giró. Revisa el Cable que va del pin 9 de la placa al servo.

## deeper:h-bridge

Dentro del controlador de motor hay dos **puentes H**, uno para cada motor. Un puente H tiene cuatro interruptores alrededor del motor. Si cierras una pareja, la corriente pasa en un sentido y el motor gira hacia delante. Si cierras la otra pareja, pasa en el otro sentido y el motor gira hacia atrás. La placa solo elige qué pareja está cerrada. La corriente la da la pila.
