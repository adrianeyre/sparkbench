## title

Cerrar el hueco

## summary

Un puente de cero ohmios es una resistencia sin resistencia. Es un puente limpio.

## complete

El puente unió la resistencia con el LED, y casi no se perdió tensión en él. Un puente de cero ohmios es un puente que parece una resistencia. Los aficionados lo usan para cruzar otra pista, o para hacer una conexión que puedan cortar más tarde.

## step:add-resistor

Añade una **resistencia** desde el cable rojo hasta una columna vacía. Selecciónala y pon su **Resistencia** en 470 Ω.

## step:add-link

El LED está en la placa, pero hay un hueco entre él y la resistencia. Añade un **puente de cero ohmios** a través del hueco. Una pata va en la columna libre de la resistencia. La otra va en la columna de la pata larga del LED. Pulsa **Ejecutar**. El LED se enciende.

## hint:needs-resistor

Arrastra una resistencia desde el cajón **Piezas** hasta la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:resistor-not-fed

Un extremo de la resistencia debe compartir columna con el cable rojo.

## hint:needs-link

Arrastra un **puente de cero ohmios** desde el cajón **Piezas** hasta la placa.

## hint:link-not-in-place

El puente debe unir la columna libre de la resistencia con la columna de la pata larga del LED.

## hint:led-current

La corriente del LED aún no es correcta.

## hint:led-dark

El LED está apagado. ¿El puente llega a la resistencia y al LED?

## hint:link-drop

El puente casi no debería gastar tensión. ¿Hay algo más en el camino?

## deeper:zero-ohm

Un puente de cero ohmios no es del todo cero. Tiene unos 0,01 Ω. A 15 mA son 0,15 mV, demasiado poco para importar. Puede llevar unos 2 A antes de fallar.
