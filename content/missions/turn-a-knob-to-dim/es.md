## title

Girar un mando para atenuar

## summary

Un codificador rotatorio gira y gira con un clic en cada paso. Una placa cuenta los clics y atenúa un LED.

## complete

Giraste el mando tres clics y la placa contó 3. Un codificador rotatorio envía dos señales de pulsos, CLK y DT. El orden en que cambian le dice a la placa en qué sentido giraste, y cada clic es una cuenta.

## step:add-encoder

Hay una placa de **microcontrolador** con un LED amarillo en la placa. Añade un **codificador rotatorio**. Conecta sus Pines CLK, DT y SW a los pines 2, 3 y 4 de la placa. Conecta su Pin **+** al Pin 5V de la placa y su Pin GND al cable negro.

## step:turn-knob

Pulsa **Ejecutar** y abre el **Monitor Serie**. Gira el mando tres clics. La placa imprime "Brightness: 3" y el LED brilla más.

## tip:turn-knob

Pulsa **Ejecutar**. Abre el **Monitor Serie**. Gira el mando tres clics.

## hint:needs-encoder

Arrastra un **codificador rotatorio** desde el cajón **Piezas** hasta el **Banco**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:clk-not-on-pin

CLK del codificador debe unirse al pin 2 de la placa.

## hint:dt-not-on-pin

DT del codificador debe unirse al pin 3 de la placa.

## hint:sw-not-on-pin

SW del codificador debe unirse al pin 4 de la placa.

## hint:vcc-not-on-5v

El Pin + del codificador debe unirse al Pin 5V de la placa.

## hint:gnd-not-to-minus

El Pin GND del codificador debe unirse al cable negro.

## hint:turn-not-seen

La placa no ha contado tres clics. Pulsa **Ejecutar**, luego selecciona el codificador y gira el mando. Revisa los cinco cables.

## deeper:quadrature

El codificador tiene dos interruptores dentro que se abren y cierran con un cuarto de vuelta de diferencia. Gira en un sentido y CLK cambia antes que DT. Gira en el otro y DT cambia primero. La placa solo tiene que ver cuál llegó primero. Eso se llama **cuadratura**. A diferencia de un potenciómetro, un codificador no tiene tope ni posición fija: solo informa de cuánto se ha movido.
