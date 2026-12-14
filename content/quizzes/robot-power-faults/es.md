## title

Fallos de energía del robot

## summary

Un interruptor envía la energía de un portapilas a los dos motores de las ruedas de un robot, con un LED que indica que está encendido. Encuentra qué falla.

## question:switch-off

Las ruedas del robot no giran y el LED de estado está apagado. ¿Qué falla?

## hint:switch-off

Mira el interruptor entre el portapilas y el robot.

## explain:switch-off

El interruptor está apagado, así que el circuito desde el portapilas está abierto. Selecciónalo y marca **Interruptor encendido**: las ruedas giran y el LED se enciende.

## question:loose-switch

El interruptor está encendido, pero las ruedas del robot no giran y el LED de estado está apagado. ¿Qué falla?

## hint:loose-switch

Mira adónde van las patas del interruptor.

## explain:loose-switch

Una pata del interruptor está en una fila para ella sola, así que no se une a nada. La energía no puede llegar al robot hasta que la pata vuelva a la fila con los Cables del robot.

## question:status-led-backwards

Las ruedas giran, pero el LED de estado sigue apagado. ¿Qué falla?

## hint:status-led-backwards

Un LED solo deja pasar la corriente en un sentido.

## explain:status-led-backwards

El LED está al revés. Su pata larga (el ánodo) debe mirar hacia el lado + del interruptor. Dale la vuelta y mostrará que el robot tiene energía.

## question:short-across-pack

Se añadió un cable, y ahora el portapilas se calienta y el robot no hace nada. ¿Qué falla?

## hint:short-across-pack

Busca un cable que una + directamente con −.

## explain:short-across-pack

Un cable une el lado + directamente con el lado −. Eso es un cortocircuito: el portapilas manda una corriente enorme por el cable y no llega nada al robot. Quita el cable.
