## title

Elige un contador binario

## summary

Un contador binario cuenta los pulsos de un reloj y muestra la cuenta en cuatro LED.

## complete

El contador sumó uno en cada pulso. Los cuatro LED muestran la cuenta en binario, 1, 2, 4 y 8. El 74HC393, el 74HCT393 y el 74LS393 cuentan igual.

## step:add-chip

Un temporizador 555 crea un reloj lento, unos dos pulsos por segundo. Añade un chip **contador binario** sobre el hueco central, a su lado. Sirve cualquiera: un 74HC393, un 74HCT393 o un 74LS393.

## step:add-leds

Añade los cuatro **LED**, cada uno con su **resistencia** de 330 Ω, desde las cuatro salidas del contador hasta el lado −. Pulsa **Ejecutar**. El LED verde, el bit más bajo, parpadea en cada pulso. Los otros parpadean más despacio.

## hint:needs-chip

Arrastra el chip contador desde el cajón **Piezas** hasta el hueco central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-leds

Arrastra cuatro LED desde el cajón **Piezas**.

## hint:keep-running

Déjalo funcionando unos segundos para ver parpadear los LED.

## hint:never-on

Un LED aún no se ha encendido. Comprueba en qué sentido está cada LED.

## hint:never-off

Un LED se queda encendido. Comprueba que cada uno une su propia salida del contador.

## deeper:binary

Cada salida cambia a la mitad de velocidad que la anterior. Lee los LED como 1, 2, 4 y 8 y el patrón cuenta de 0 a 15 y luego empieza otra vez.
