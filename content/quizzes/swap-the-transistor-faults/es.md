## title

Fallos al cambiar el transistor

## summary

Un interruptor debería encender un transistor y su LED. Encuentra qué lo impide.

## question:bc337-emitter-to-plus

El interruptor del BC337 está encendido, pero el LED sigue apagado. ¿Qué cable está en el raíl equivocado?

## hint:bc337-emitter-to-plus

El emisor de un transistor NPN debe ir al raíl −.

## explain:bc337-emitter-to-plus

El cable del emisor va al raíl +. Un transistor NPN necesita su emisor en −, así que nunca puede encenderse.

## question:bc548-base-loose

El interruptor del BC548 está encendido, pero el LED sigue apagado. ¿Qué pieza está en el lugar equivocado?

## hint:bc548-base-loose

Sigue el camino desde el interruptor hasta la pata del medio del transistor.

## explain:bc548-base-loose

Una pata de la resistencia de base está en una fila aparte. No llega corriente a la base, así que el transistor sigue apagado.

## question:tip31c-too-big

El interruptor del TIP31C está encendido, pero el LED luce muy poco. ¿Qué pieza está mal?

## hint:tip31c-too-big

Lee el valor de la resistencia de base.

## explain:tip31c-too-big

La resistencia de base es de 10 MΩ. La corriente de base es minúscula, así que incluso un transistor de potencia deja pasar muy poca. Unos 1 kΩ lo encienden del todo.

## question:bc557-emitter-to-minus

El interruptor PNP del BC557 está encendido, pero el LED sigue apagado. ¿Qué cable está en el raíl equivocado?

## hint:bc557-emitter-to-minus

El emisor de un transistor PNP va al raíl +.

## explain:bc557-emitter-to-minus

El cable del emisor va al raíl −. Un transistor PNP necesita su emisor en +, así que no puede fluir corriente.

## question:tip32c-switch-unplugged

El interruptor PNP del TIP32C está encendido, pero el LED sigue apagado. ¿Qué cable está mal?

## hint:tip32c-switch-unplugged

El interruptor debe bajar la base hasta el raíl −.

## explain:tip32c-switch-unplugged

El cable del interruptor al raíl − está una columna más allá. Nada baja la base, así que el transistor PNP sigue apagado.

## question:tip127-led-backwards

El TIP127 se enciende, pero el LED sigue apagado. ¿Qué está mal?

## hint:tip127-led-backwards

Comprueba hacia dónde mira el LED.

## explain:tip127-led-backwards

El LED está al revés. Su pata corta debe ir al raíl −.
