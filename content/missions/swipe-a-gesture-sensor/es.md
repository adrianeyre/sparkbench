## title

Desliza un sensor de gestos

## summary

Un APDS-9960 ve pasar una mano. Una placa convierte cada deslizamiento en un LED encendido.

## complete

Tu sensor de gestos funciona. El APDS-9960 tiene cuatro diminutos sensores de luz que ven pasar una mano. La placa le pregunta por I2C hacia dónde fue la mano, imprime la respuesta y enciende ese LED. Funciona a 3,3 V, así que su VCC se une al pin 3V3 de la placa.

## step:add-sensor

Añade un **sensor de gestos APDS-9960**. Su VCC va al pin **3V3** de la placa, **no** al pin 5V, que podría dañarlo. Su GND va junto al cable negro, su SDA a **A4** y su SCL a **A5**.

## step:swipe-left

Pulsa **Ejecutar**. Selecciona el sensor y pulsa **Deslizar a la izquierda**. La placa imprime Left y se enciende el LED amarillo.

## tip:swipe-left

Pulsa **Ejecutar**, luego selecciona el sensor y pulsa **Deslizar a la izquierda**.

## hint:needs-sensor

Arrastra un **sensor de gestos APDS-9960** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:vcc-not-to-3v3

El VCC del sensor debe compartir columna con el pin **3V3** de la placa.

## hint:gnd-not-to-minus

El GND del sensor debe compartir columna con el cable negro.

## hint:sda-not-on-a4

El SDA del sensor debe compartir columna con el pin **A4** de la placa.

## hint:scl-not-on-a5

El SCL del sensor debe compartir columna con el pin **A5** de la placa.

## hint:no-swipe

La placa no ha visto ningún deslizamiento. Pulsa **Ejecutar** y luego pulsa **Deslizar a la izquierda**.

## hint:left-lit

La corriente del LED amarillo todavía no es la correcta.

## hint:no-swipe-seen

El LED amarillo está apagado. Pulsa **Ejecutar**, selecciona el sensor y pulsa **Deslizar a la izquierda**.

## deeper:more-than-gestures

El APDS-9960 hace cuatro trabajos. Lee gestos, lo cerca que está una mano, el color que tiene delante y la luz de la habitación. Cada uno es un estímulo aparte en la pieza. Esta misión solo usa los gestos.
