## title

Fallos en chips comparadores

## summary

Cada comparador debería poner su salida en bajo y encender el LED. Encuentra qué lo impide.

## question:lm2903-unpowered

El LED sigue apagado. ¿Qué cable está en el sitio equivocado?

## hint:lm2903-unpowered

Un chip necesita alimentación en su pin de suministro. Síguelo hasta el riel +.

## explain:lm2903-unpowered

El cable al pin de suministro del LM2903 está una columna más allá. Sin alimentación, no puede poner su salida en bajo.

## question:lm2903-led-backwards

El LM2903 pone la salida en bajo, pero el LED sigue apagado. ¿Qué está mal?

## hint:lm2903-led-backwards

¿Hacia dónde debería mirar el LED, entre + y la salida?

## explain:lm2903-led-backwards

El LED está al revés, así que bloquea la corriente hacia la salida.

## question:lm2901-reference

El LED sigue apagado. ¿Qué resistencia tiene el valor equivocado?

## hint:lm2901-reference

La entrada + debe estar por debajo de la entrada −. ¿Qué resistencia fija la entrada +?

## explain:lm2901-reference

La resistencia de abajo en la entrada + es de 47 kΩ, no de 4,7 kΩ. Eso sube la entrada + por encima de la entrada −, así que la salida del LM2901 sigue apagada.

## question:lm2901-unpowered

El LED sigue apagado. ¿Qué cable está en el sitio equivocado?

## hint:lm2901-unpowered

El pin 3 del chip es su alimentación.

## explain:lm2901-unpowered

El cable al pin 3 está una columna más allá, así que el LM2901 no tiene alimentación.
