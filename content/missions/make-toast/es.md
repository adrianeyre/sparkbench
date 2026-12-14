## title

Haz una tostada

## summary

Usa un corte para que la tostadora se apague una vez, cuando la tostada está lista.

## complete

Has hecho una tostadora. Calienta hasta 150 °C, luego el corte se abre y se queda abierto, como una tostada que salta. Esto es una simulación. Nunca trabajes en una instalación eléctrica real: es trabajo de un electricista cualificado.

## step:add-cut-out

Añade un **termostato** en el cable marrón de fase. Pon su **Acción** en **Cortar una vez** y su **Temperatura fijada** en 150 °C.

## step:add-element

Añade una **resistencia calefactora** desde el corte hasta el neutro azul. Pon su **Temperatura máxima** en 250 °C y su **Tiempo de calentamiento** en 5 s. Pulsa **Ejecutar**: se calienta y luego corta.

## tip:add-cut-out

Añade un termostato con un borne en el cable marrón de fase, y pon su **Acción** en **Cortar una vez**.

## tip:add-element

Añade una resistencia calefactora. Su fase va al borne libre del corte y su neutro al neutro azul.

## hint:no-cut-out

Añade un termostato con un borne en el cable marrón de fase, y pon su **Acción** en **Cortar una vez**.

## hint:not-150

Pon la **Temperatura fijada** del termostato en 150 °C.

## hint:no-heater

Añade una resistencia calefactora. Su fase va al borne libre del corte y su neutro al neutro azul.

## hint:never-hot

La resistencia nunca llegó a 150 °C. Pon su **Temperatura máxima** en 250 °C y su **Tiempo de calentamiento** en 5 s.

## hint:never-cut-out

La resistencia sigue caliente. ¿Está el termostato en **Cortar una vez**, entre la fase y la resistencia?

## deeper:latching

Un corte se queda enclavado: una vez abierto, sigue abierto hasta que se rearma. En una tostadora real, bajar la palanca lo rearma. Aquí lo hace pulsar **Ejecutar** otra vez.
