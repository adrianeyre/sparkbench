## title

Luz oscura con un amplificador operacional doble

## summary

Cualquier amplificador operacional doble puede actuar como comparador. Usa uno para encender un LED cuando un sensor de luz ve oscuridad.

## complete

Tu luz oscura funciona. El amplificador operacional no tiene realimentación, así que solo pregunta qué entrada es más alta. Cuando el lado del sensor de luz sube por encima del lado del mando, la salida salta a alto y el LED se enciende. Un LM358, TL072, NE5532, MCP6002 o LM2904 harían este trabajo.

## step:add-op-amp

Esta placa funciona a 5 V. Añade un **amplificador operacional doble**. Un **LM358** es un buen comienzo. Un **TL072**, **NE5532**, **MCP6002** o **LM2904** también sirven. Cuenta los pines desde la muesca: el pin 8 va al cable rojo y el pin 4 al negro. El pin 3 (+) va junto al sensor de luz. El pin 2 (−) va junto a la pata central del mando. Pulsa **Ejecutar**.

## step:add-led

Añade un **LED** desde la resistencia de 330 Ω al cable negro. Su pata larga mira hacia la resistencia. Pulsa **Ejecutar**. La habitación está iluminada, así que el LED está apagado. Selecciona el sensor de luz y baja el **Nivel de luz** hasta 1 lux.

## hint:needs-op-amp

Arrastra un amplificador operacional doble del cajón de **Piezas**. Un LM358 es una buena opción.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:no-power

El pin 8 debe compartir columna con el cable rojo. El pin 4 debe compartir columna con el cable negro.

## hint:plus-not-on-sensor

El pin 3 (la entrada + del primer amplificador operacional) debe compartir columna con el sensor de luz.

## hint:minus-not-on-knob

El pin 2 (la entrada − del primer amplificador operacional) debe compartir columna con la pata central del mando.

## hint:led-not-on-output

La resistencia y el LED deben formar una cadena desde el pin 1, la salida, hasta el cable negro. La pata larga del LED mira hacia la resistencia.

## hint:led-current

El LED todavía no hace lo que debería.

## hint:still-bright

El LED está apagado. Haz que oscurezca: selecciona el sensor de luz y baja el **Nivel de luz** mientras el circuito funciona.

## deeper:low-supply

Todos los amplificadores operacionales dobles de aquí tienen las mismas ocho patas, así que se pueden intercambiar. Pero comprueba la alimentación. El MCP6002 es una pieza de 5,5 V. 9 V lo dañarían. Por eso esta placa funciona a 5 V, que todos aceptan. El MCP6002 también puede llevar su salida casi hasta cada raíl. Un LM358 o LM2904 se queda unos 1,5 V por debajo de la alimentación.
