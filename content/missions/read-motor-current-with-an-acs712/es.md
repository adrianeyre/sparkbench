## title

Leer la corriente de un motor con un ACS712

## summary

Un ACS712 lleva la corriente de una carga y da una tensión que la sigue. Una placa lee esa tensión y calcula la corriente.

## complete

Tu medidor de corriente funciona. Toda la corriente del motor pasa por el ACS712. Su pin OUT reposa en la mitad de la alimentación, 2,5 V, y se mueve 185 mV por cada amperio. La placa lee OUT en su pin A0 y calcula los miliamperios.

## step:add-motor

El **sensor de corriente ACS712** ya está en el Banco, conectado a la placa. Su IP+ está en el cable rojo y su IP− espera una carga. Añade un **motor de CC**. Su pata + va en la columna donde acaba el Cable IP− del ACS712. Su pata − va junto al cable negro.

## step:run-motor

Pulsa **Ejecutar** y abre el **Monitor Serie**. El motor arranca y la placa imprime su corriente en miliamperios.

## tip:run-motor

Pulsa **Ejecutar** y abre el **Monitor Serie**.

## hint:needs-motor

Arrastra un **motor de CC** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:motor-not-on-ipm

La pata + del motor debe compartir columna con el final del Cable IP− del ACS712.

## hint:motor-not-to-minus

La pata − del motor debe compartir columna con el cable negro.

## hint:out-not-on-a0

El Cable OUT del ACS712 debe llegar al pin **A0** de la placa. Ya está conectado: no lo muevas.

## hint:no-reading

La placa no ha impreso ninguna lectura. Pulsa **Ejecutar** y comprueba que el motor está en su sitio.

## hint:motor-turns

La corriente del motor todavía no es la correcta.

## hint:motor-not-fed

No llega corriente al motor. Comprueba que las dos patas están en las columnas correctas.

## deeper:half-supply

El sensor puede medir corriente en ambos sentidos, así que la corriente cero queda en la mitad de su rango: 2,5 V. Una pieza de 5 A se mueve 185 mV por cada amperio, desde unos 1,6 V a −5 A hasta 3,4 V a +5 A. Una placa con un lector de 10 bits ve escalones de unos 26 mA.
