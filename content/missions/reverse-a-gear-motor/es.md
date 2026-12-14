## title

Invierte un motorreductor

## summary

Un chip de puente en H, como el SN754410 o el L293D, deja que un motor gire en ambos sentidos. Dos interruptores eligen adelante o atrás.

## complete

El chip intercambia por ti las dos conexiones del motor. Un interruptor envía la corriente por el motor en un sentido y el otro la envía en el sentido contrario. Un chip de puente en H como el SN754410 o el L293D es la forma en que la mayoría de coches de juguete y robots van marcha atrás.

## step:add-driver

Añade un **chip controlador de puente en H**. Un **SN754410** es un buen comienzo; un **L293D** es igual por dentro. Ponlo atravesando el hueco central. Sus pines 1, 8 y 16 van junto al cable rojo y su pin 4 junto al cable negro. Los pines 2 y 7 van a los dos interruptores.

## step:add-motor

Añade un **motorreductor** entre los pines 3 y 6 del chip. Pulsa **Ejecutar**, selecciona el interruptor izquierdo y marca **Interruptor encendido**: el motor gira hacia adelante.

## step:go-backwards

Apaga el interruptor izquierdo. Selecciona el interruptor derecho y marca **Interruptor encendido**. La corriente por el motor fluye en sentido contrario, así que gira hacia atrás.

## tip:go-backwards

Apaga el interruptor izquierdo, luego selecciona el interruptor derecho y marca **Interruptor encendido**.

## hint:needs-driver

Arrastra un **SN754410** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:enable-not-high

El pin 1 (el pin de habilitación) debe compartir columna con el cable rojo.

## hint:power-not-high

El pin 16 debe compartir columna con el cable rojo.

## hint:ground-not-low

El pin 4 debe compartir columna con el cable negro.

## hint:input-not-on-button

El pin 2 debe compartir columna con el interruptor izquierdo.

## hint:needs-motor

Arrastra un **motorreductor** desde el cajón **Piezas**.

## hint:motor-not-on-out1

La pata + del motor debe compartir columna con el pin 3 del chip.

## hint:motor-not-on-out2

La pata − del motor debe compartir columna con el pin 6 del chip.

## hint:forward-current

El motor todavía no recibe la corriente correcta.

## hint:motor-still

El motor no gira. Selecciona el interruptor izquierdo y marca **Interruptor encendido**.

## hint:backward-volts

El motor todavía no gira hacia atrás.

## hint:wrong-way

El motor sigue girando hacia adelante. Apaga el izquierdo y enciende el derecho.

## deeper:the-h

El chip tiene cuatro interruptores alrededor del motor, dibujados como la letra H. Cierra el de arriba a la izquierda y el de abajo a la derecha y la corriente va en un sentido por el motor. Cierra el otro par y va en el sentido contrario.

## deeper:two-chips

El L293D y el SN754410 tienen los mismos pines. El SN754410 aguanta algo más de corriente y pierde algo menos de voltaje. Así que puedes cambiar uno por otro.
