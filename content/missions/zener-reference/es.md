## title

Una referencia Zener

## summary

Un diodo Zener mantiene una tensión estable. Cada Zener tiene su propio valor, como 3,3 V, 5,1 V o 12 V.

## complete

El Zener mantuvo una tensión estable entre sus patas, y la resistencia se quedó con el resto de los 18 V. Cada Zener mantiene su propio número: uno de 3,3 V mantiene unos 3,3 V, uno de 12 V unos 12 V. Un diodo TVS es un Zener robusto que protege un circuito de picos de tensión.

## step:add-zener

La fuente es una **fuente de CC** puesta en 18 V. Una resistencia de 470 Ω lleva a una columna vacía. Añade un **diodo Zener** desde esa columna hasta −, al revés: su franja va hacia la resistencia. Un **Zener de 5,1 V** es un buen comienzo. Un Zener de **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V** o un **diodo TVS** también sirve. Pulsa **Ejecutar**.

## step:add-led

Añade el **LED** después de la resistencia de 1 kΩ. Su pata larga va junto a la resistencia. Pulsa **Ejecutar**. El LED brilla con la tensión estable que crea el Zener.

## hint:needs-zener

Arrastra un diodo Zener desde el cajón **Piezas** hasta la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:zener-not-to-minus

El extremo liso del Zener (el ánodo) debe unirse al riel −.

## hint:zener-not-to-resistor

La franja del Zener (el cátodo) debe compartir columna con la resistencia de 470 Ω.

## hint:zener-current

La corriente del Zener aún no es la correcta.

## hint:zener-not-holding

El Zener no conduce en inversa. Su franja debe mirar hacia la resistencia, y la fuente debe dar 18 V.

## hint:zener-voltage

La tensión en el Zener aún no es la correcta.

## hint:zener-high

La tensión es demasiado alta. ¿Está el Zener del lado correcto?

## hint:needs-led

Arrastra un LED desde el cajón **Piezas** hasta la placa.

## hint:led-not-in-place

El LED va de la resistencia de 1 kΩ a −, con la pata larga junto a la resistencia.

## hint:led-current

La corriente del LED aún no es la correcta.

## hint:led-dark

El LED está apagado. ¿Está del lado correcto?

## hint:supply-not-18

Selecciona la fuente y pon su **Tensión** en 18 V.

## deeper:zener-share

Al revés, un Zener actúa como cualquier diodo: conduce a unos 0,7 V. Del lado correcto, bloquea hasta que la tensión entre sus patas llega a su valor nominal, y entonces conduce con fuerza y mantiene esa tensión. La resistencia se queda con la diferencia: para un Zener de 5,1 V con 18 V, la resistencia de 470 Ω tiene 12,9 V, así que circulan unos 27 mA.
