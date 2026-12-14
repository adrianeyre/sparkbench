## title

Fallos de alimentación

## summary

Reguladores y fuentes que dan el voltaje equivocado o ninguno. Encuentra el error.

## question:no-input

El LED del regulador se queda apagado. ¿Qué cable está mal?

## hint:no-input

¿La pata IN del regulador está unida al carril +?

## explain:no-input

El cable a la pata IN del regulador no va a ninguna parte. Ningún voltaje llega al regulador, así que no sale nada de él.

## question:no-output

El LED se queda apagado, pero la fuente está bien. ¿Qué pieza está mal?

## hint:no-output

Un regulador necesita las tres patas conectadas. ¿Qué pata está sola?

## explain:no-output

La pata OUT está en una fila aparte, así que nada la une al LED. El regulador funciona, pero su voltaje nunca llega a la carga.

## question:output-short

El LED se queda apagado y el regulador se calienta. ¿Qué está mal?

## hint:output-short

¿Hay algo que una la salida del regulador directamente al carril −?

## explain:output-short

Este cable une la salida directamente al carril −. El regulador está en cortocircuito y se calienta intentando empujar corriente por él.

## question:cap-backwards

El condensador grande en la entrada del regulador se hincha y falla. ¿Qué está mal?

## hint:cap-backwards

Un condensador electrolítico tiene una pata + larga. ¿Hacia dónde mira?

## explain:cap-backwards

El condensador está al revés. Uno electrolítico solo aguanta alrededor de 1 V en sentido inverso, así que se daña.

## question:supply-too-low

Este 7805 debería dar 5 V, pero su salida es menor y el LED luce tenue. ¿Qué pieza está mal?

## hint:supply-too-low

Un 7805 necesita su entrada al menos a 7 V. ¿Qué está recibiendo?

## explain:supply-too-low

La fuente de banco está ajustada a 3 V. Un 7805 necesita unos 2 V más que su salida, así que no puede llegar a 5 V con eso. Sube la fuente a 9 V o más.

## question:led-too-much

El LED de la pila destella y se muere. ¿Qué pieza está mal?

## hint:led-too-much

Mira el valor de la resistencia.

## explain:led-too-much

La resistencia es de solo 1 Ω. Entonces un portapilas de 6 V empuja demasiada corriente por el LED y se quema. Unos 330 Ω es lo correcto.
