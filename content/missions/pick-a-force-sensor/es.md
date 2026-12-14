## title

Elige un sensor de fuerza

## summary

La resistencia de un sensor de fuerza baja cuando lo presionas. Construye un divisor que muestre con qué fuerza se presiona.

## complete

Tu medidor de presión funciona. Sin tocar, el sensor tiene unos cientos de kiloohmios y la tensión del centro está cerca de 0 V. Presionado con 20 N, baja a unos 500 Ω, así que casi no toma tensión y el centro salta a casi 5 V. Una almohadilla pequeña y una grande funcionan así.

## step:add-pad

Añade un **sensor de fuerza** encima de la resistencia de 10 kΩ. Sirve tanto el **Sensor de fuerza (FSR)** como el **Sensor de fuerza grande**. Una pata va junto al cable rojo y la otra junto a la resistencia. Pulsa **Ejecutar**. Nadie lo presiona, así que el centro se queda por debajo de 0,5 V.

## step:press-it

Selecciona el sensor de fuerza y sube la **Fuerza** a 20 N, como si te subieras encima. La tensión del centro salta por encima de 4 V.

## tip:press-it

Selecciona el sensor de fuerza y luego desliza la **Fuerza** hacia arriba mientras el circuito funciona.

## hint:needs-pad

Arrastra un **sensor de fuerza** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:pad-not-to-plus

Una pata del sensor de fuerza debe compartir columna con el cable rojo.

## hint:pad-not-at-mid

La otra pata debe compartir columna con la resistencia de 10 kΩ.

## hint:rest-voltage

La tensión del centro es demasiado alta sin nadie en la almohadilla. Comprueba las dos patas del sensor de fuerza.

## hint:pressed-voltage

La tensión del centro aún no es lo bastante alta.

## hint:not-pressed

La tensión del centro sigue baja. Selecciona el sensor de fuerza y sube la **Fuerza** a 20 N.

## deeper:not-a-scale

Un sensor de fuerza te dice con qué fuerza, pero no cuánto, en gramos. Su resistencia cambia en una curva, no en una línea recta, y se desvía con el tiempo. Sirve para “¿hay alguien?” y “¿más fuerte o más suave?”. Para pesar, usa una célula de carga.
