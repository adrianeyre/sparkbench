<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **anemómetro de cazoletas** mide la velocidad del viento. Tres cazoletas en un eje giran con el viento, y un imán en el eje cierra un interruptor reed una vez por vuelta. El interruptor se cierra una vez por segundo por cada 2,4 km/h de viento.

Tiene dos cables, A y B: los dos extremos del interruptor. Conecta uno a un pin de la placa configurado como INPUT_PULLUP y el otro a GND; el pin lee bajo mientras el interruptor está cerrado (aquí, durante media vuelta). Cuenta los flancos de bajada durante unos segundos, mejor con una interrupción: km/h = cierres por segundo × 2,4.

Ajusta la **Velocidad del viento** durante una ejecución. En una estación meteorológica va junto a la veleta y el pluviómetro.
