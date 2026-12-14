## title

Elige un biestable D

## summary

Un biestable D copia un interruptor solo cuando pulsas el botón de reloj y luego lo recuerda.

## complete

El biestable D guardó un bit. El interruptor dijo qué guardar y el botón de reloj dijo cuándo. El 74HCT74 y el 74LS74 contienen dos de estos cada uno.

## step:add-chip

Un **interruptor de palanca** (encendido) y un **pulsador** ya están listos. Añade un chip **biestable D** sobre el hueco central, a su lado. Sirve cualquiera: un 74HCT74 o un 74LS74, o el 74HC74.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** verde desde la salida Q hasta el lado −. Pulsa **Ejecutar**. Toca el botón con **Mantener pulsado** y suéltalo. El LED se enciende y se queda encendido.

## hint:needs-chip

Arrastra el chip biestable D desde el cajón **Piezas** hasta el hueco central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:bit-not-stored

El LED está apagado. ¿Está encendido el interruptor de datos? Toca el botón de reloj una vez y suéltalo.

## deeper:edge

Un biestable D copia D a Q solo en el instante en que sube el reloj. El resto del tiempo ignora D. Así es como guarda un bit.
