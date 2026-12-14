## title

Fallos en chips de amplificadores operacionales

## summary

Cada amplificador operacional debería encender un LED. Encuentra el único error de cada circuito.

## question:tl072-unpowered

El LED sigue apagado. ¿Qué cable está en el sitio equivocado?

## hint:tl072-unpowered

El pin 8 del chip es su alimentación. Sigue su cable.

## explain:tl072-unpowered

El cable al pin 8 está una columna más allá, así que el TL072 no tiene alimentación y su salida se queda en 0 V.

## question:ne5532-led-backwards

La salida del NE5532 está en alto, pero el LED sigue apagado. ¿Qué está mal?

## hint:ne5532-led-backwards

Comprueba hacia dónde mira el LED.

## explain:ne5532-led-backwards

El LED está al revés, así que bloquea la corriente de la salida.

## question:mcp6002-ground

El LED sigue apagado. ¿Qué cable va al riel equivocado?

## hint:mcp6002-ground

El pin 4 del chip debe ir a −.

## explain:mcp6002-ground

El cable del pin 4 va al riel +. Los dos pines de alimentación están en +, así que el MCP6002 no tiene alimentación.

## question:lm2904-reference

El LM2904 nunca enciende el LED. ¿Qué pieza tiene el ajuste equivocado?

## hint:lm2904-reference

La entrada − debe quedarse por debajo de la entrada +, que está en unos 4,1 V.

## explain:lm2904-reference

La perilla está girada al máximo, así que la entrada − queda cerca de 4,75 V. Eso está por encima de la entrada + en 4,1 V, así que la salida se queda en bajo.

## question:tl071-follower-loose

El LED del seguidor TL071 sigue apagado. ¿Qué pieza está en el sitio equivocado?

## hint:tl071-follower-loose

Comprueba que cada pata de la resistencia del LED comparte fila con algo.

## explain:tl071-follower-loose

Una pata de la resistencia del LED está en una fila aparte, así que la salida no puede llegar al LED.
