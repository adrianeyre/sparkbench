## title

Fallos en chips temporizadores

## summary

Cada chip temporizador debería hacer parpadear un LED. Encuentra el error de cada circuito.

## question:icm7555-reset

El LED nunca parpadea. ¿Qué cable va al riel equivocado?

## hint:icm7555-reset

El pin 4 (reset) debe mantenerse en alto para que el temporizador funcione.

## explain:icm7555-reset

El cable del pin 4 va al riel −. Un reset en bajo detiene el ICM7555, y su salida se queda en bajo.

## question:tlc555-no-power

El LED nunca parpadea. ¿Qué cable está en el sitio equivocado?

## hint:tlc555-no-power

El pin 8 es la alimentación del chip. Sigue su cable.

## explain:tlc555-no-power

El cable al pin 8 está una columna más allá, así que el TLC555 no tiene alimentación.

## question:lmc555-led-backwards

El LMC555 funciona, pero el LED nunca se enciende. ¿Qué está mal?

## hint:lmc555-led-backwards

Comprueba hacia dónde mira el LED.

## explain:lmc555-led-backwards

El LED está al revés, así que bloquea la corriente de la salida.

## question:icm7556-second-reset

El LED verde parpadea, pero el rojo nunca. ¿Qué cable va al riel equivocado?

## hint:icm7556-second-reset

Cada temporizador tiene su propio pin de reset: 4 y 10.

## explain:icm7556-second-reset

El pin 10 está conectado a −, así que el segundo temporizador del ICM7556 se mantiene en reset. El primer temporizador sigue funcionando.

## question:icm7556-no-power

Ninguno de los dos LED parpadea. ¿Qué cable está en el sitio equivocado?

## hint:icm7556-no-power

El pin 14 es la alimentación del chip.

## explain:icm7556-no-power

El cable al pin 14 está una columna más allá, así que ninguno de los dos temporizadores tiene alimentación.
