## title

Fallos en chips lógicos

## summary

Contadores, biestables, búferes y optoacopladores tienen cada uno un error. Encuéntralo.

## question:counter-clear-high

El reloj parpadea, pero los LED del contador nunca cambian. ¿Qué cable está mal?

## hint:counter-clear-high

La entrada de borrado de un contador debe estar en bajo para contar.

## explain:counter-clear-high

El cable extra mantiene en alto la entrada de borrado del contador. Un contador retenido en borrado no puede contar: sus salidas se quedan en bajo.

## question:counter-unpowered

El reloj parpadea, pero los LED del contador siguen apagados. ¿Qué cable está mal?

## hint:counter-unpowered

El pin 14 es la alimentación + del chip.

## explain:counter-unpowered

El cable al pin 14 está una columna más allá, así que el contador no tiene alimentación.

## question:flip-flop-no-feedback

El biestable debería hacer parpadear su LED a la mitad de la velocidad del reloj. El LED sigue apagado. ¿Qué cable es el problema?

## hint:flip-flop-no-feedback

La salida Q̄ se realimenta a la entrada D.

## explain:flip-flop-no-feedback

El cable de D (pin 2) está fuera de su fila. Sin nada en D, el biestable no alterna.

## question:flip-flop-ground-wrong

El reloj amarillo parpadea, pero el LED del biestable sigue apagado. ¿Qué cable está mal?

## hint:flip-flop-ground-wrong

El pin 7 es la alimentación − del chip.

## explain:flip-flop-ground-wrong

El cable del pin 7 va al riel +. Los dos pines de alimentación están en +, así que el biestable no tiene alimentación.

## question:schmitt-nand-disabled

Este parpadeador con NAND Schmitt debería hacer parpadear su LED. El LED sigue apagado. ¿Qué pieza está mal configurada?

## hint:schmitt-nand-disabled

El interruptor habilita la puerta.

## explain:schmitt-nand-disabled

El interruptor de habilitación está apagado. Con una entrada en bajo, la salida del NAND se queda en alto, así que el reloj no funciona.

## question:buffer-unpowered

El sensor lee claro, pero el LED del búfer sigue apagado. ¿Qué cable está mal?

## hint:buffer-unpowered

El pin 1 es la alimentación + de este chip.

## explain:buffer-unpowered

El cable al pin 1 está una columna más allá, así que el búfer no tiene alimentación.

## question:buffer-led-backwards

La salida de un búfer 74HC4050 está en alto, pero su LED sigue apagado. ¿Qué pasa?

## hint:buffer-led-backwards

Comprueba hacia dónde mira el LED.

## explain:buffer-led-backwards

El LED está del lado equivocado, así que no pasa corriente.

## question:opto-input-open

El interruptor está encendido, pero el LED del optoacoplador sigue apagado. ¿Qué cable es el problema?

## hint:opto-input-open

El LED interno del chip necesita un camino de vuelta a −.

## explain:opto-input-open

El cable del cátodo del chip (pin 2) a − está fuera de su fila. El LED interno no tiene camino de retorno, así que nunca se enciende y nada cruza el hueco.

## question:opto-weak-input

El interruptor está encendido, pero el LED de salida de este 4N35 está casi apagado. ¿Qué pieza tiene el valor equivocado?

## hint:opto-weak-input

Lee el valor de la resistencia de entrada.

## explain:opto-weak-input

La resistencia de entrada es de 1 MΩ, así que solo unos pocos µA circulan por el LED interno del chip. Casi no cruza luz el hueco.
