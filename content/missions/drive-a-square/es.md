<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Dibuja un cuadrado

## summary

Avanza, gira un cuarto de vuelta y repítelo cuatro veces: el robot dibuja un cuadrado.

## complete

Tu robot recorrió un cuadrado y terminó cerca de donde empezó. Cada lado fue un tramo recto. Cada esquina fue un cuarto de vuelta en el sitio. El programa decide cuánto dura cada uno.

## step:join-right-motor

Todavía no se le puede decir al motor derecho hacia dónde girar. Añade dos Cables: uno del pin 8 de la placa al pin 10 del controlador, y otro del pin 2 al pin 15 del controlador.

## step:square

Abre la **Arena** y pulsa **Ejecutar**. El robot avanza y luego gira a la izquierda en el sitio, cuatro veces seguidas. Debe pasar por la zona de meta de la esquina del fondo y dar la vuelta completa.

## tip:square

Elige **Arena** encima del Banco y pulsa **Ejecutar**. Si ejecutas en el Banco, el robot está levantado sobre un soporte y no puede moverse. Si te pasa, pulsa **Reiniciar** y vuelve a ejecutar en la Arena.

## hint:right-input-a-missing

Une el pin 8 de la placa al pin 10 del controlador, donde lo muestra la pista fantasma.

## hint:right-input-b-missing

Une el pin 2 de la placa al pin 15 del controlador, donde lo muestra la pista fantasma.

## hint:missed-corner

El robot no llegó a la esquina del fondo. Comprueba que las dos ruedas giran hacia delante en los tramos rectos.

## hint:not-turned-round

El robot no ha dado la vuelta completa. Comprueba que en cada esquina la rueda derecha gira hacia delante mientras la izquierda gira hacia atrás.

## deeper:dead-reckoning

El robot no sabe dónde está. Solo avanza durante un tiempo y gira durante un tiempo. Esto se llama **navegación por estima**. En cada esquina se suman pequeños errores, así que después de muchos cuadrados se va desviando. Los robots reales lo comprueban con sensores, como contadores de ruedas o una brújula, para no perderse.
