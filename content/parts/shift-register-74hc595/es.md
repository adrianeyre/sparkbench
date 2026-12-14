<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **74HC595** es un registro de desplazamiento que convierte tres pines de la placa en ocho salidas. La placa envía un byte bit a bit: pone SER en alto o en bajo y luego da un pulso en SRCLK, y cada pulso mueve cada bit un lugar. Cuando los ocho están dentro, un pulso en RCLK los copia a las salidas QA a QH a la vez, así que los LED nunca parpadean mientras entra el siguiente byte.

Es un chip de 16 pines. VCC y GND lo alimentan de 2 a 6 V. OĒ debe estar en bajo para que las salidas funcionen, y SRCLR̄ debe estar en alto, o el registro se mantiene vacío. QH' es el bit que cae por el final: conéctalo a SER de un segundo 74HC595, da reloj a ambos a la vez, y tres pines manejan dieciséis salidas, o más con más chips.

Cada salida puede manejar un LED a través de una resistencia. Sirve para filas de LED, dígitos de 7 segmentos, barras de LED y placas de relés. En C, `shiftOut` envía un byte; en MicroPython lo hace el controlador `sr_74hc595_bitbang`.
