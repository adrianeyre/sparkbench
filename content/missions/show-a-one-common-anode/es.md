## title

Display de ánodo común

## summary

Un display de ánodo común comparte su pata +. Une un segmento a − a través de una resistencia y se enciende.

## complete

El display muestra un 7. En un display de ánodo común, la pata compartida va a + y un segmento se enciende cuando la corriente sale de él hacia −. El display verde funciona igual, pero brilla en verde.

## step:add-display

Añade un **display de siete segmentos** a lo largo del centro de la placa. Su pata compartida (**com**) va al cable rojo, **+**. Un display de ánodo común **verde** también sirve. Todavía no se enciende nada.

## step:draw-a-one

Añade dos **resistencias** desde el segmento **b** y el segmento **c** hasta −, el cable negro. Pulsa **Ejecutar**. Los dos segmentos de la derecha se encienden y muestran un 1.

## step:draw-a-seven

Añade una **resistencia** más desde el segmento **a**, arriba, hasta −. Pulsa **Ejecutar**. Ahora se lee un 7.

## hint:needs-display

Arrastra un display de siete segmentos del cajón de **Piezas** a la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:common-not-to-plus

En un display de ánodo común, la pata compartida debe ir al cable rojo, +. Pasa el ratón por las patas para ver sus nombres.

## hint:needs-resistors

Necesitas dos resistencias. Arrástralas del cajón de **Piezas**.

## hint:b-not-to-minus

Cada resistencia debe unir una pata de segmento con el cable negro, −.

## hint:b-not-joined

Una resistencia debe compartir columna con la pata del segmento b.

## hint:c-not-joined

Una resistencia debe compartir columna con la pata del segmento c.

## hint:segment-current

Los segmentos aún no reciben una corriente segura.

## hint:dark

No fluye corriente. ¿Está la pata compartida en +, y llega cada resistencia a −?

## hint:needs-third

Necesitas tres resistencias en total. Añade una para el segmento a.

## hint:a-not-joined

Una resistencia debe compartir columna con la pata del segmento a.

## hint:a-current

El segmento de arriba no recibe una corriente segura.

## hint:a-dark

El segmento a está apagado. Comprueba que su resistencia llega a −.

## deeper:common-anode

Un display de ánodo común tiene sus siete ánodos de LED unidos a una pata. Une esa pata a + y baja la pata propia de un segmento a − a través de una resistencia para encenderlo. Es lo contrario de un display de cátodo común, donde la pata compartida va a − y cada segmento se alimenta desde +. Los microcontroladores suelen manejar displays de ánodo común bajando un pin.
