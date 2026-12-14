## title

Mide un LED con un INA219

## summary

Un INA219 se sitúa en el camino de la alimentación e informa de la tensión, la corriente y la potencia a una placa. Mide un LED con él.

## complete

Tu medidor de potencia funciona. Toda la corriente del LED pasa por una diminuta resistencia shunt dentro del INA219. El chip mide la pequeña tensión en ella y calcula la corriente. Le dice a la placa los voltios, miliamperios y milivatios por I2C.

## step:add-meter

Añade un **sensor de corriente y tensión INA219**. Su VCC va al pin **5V** de la placa y su GND junto al cable negro. Su SDA va a **A4** y su SCL a **A5**. Su VIN+ va junto al cable rojo y su VIN− a la resistencia, para que la corriente del LED pase por él.

## step:read-power

Pulsa **Ejecutar** y abre el **Monitor Serie**. La placa imprime los voltios, los miliamperios y los milivatios. El LED toma unos 20 mA.

## tip:read-power

Pulsa **Ejecutar** y abre el **Monitor Serie**.

## hint:needs-meter

Arrastra un **sensor de corriente y tensión INA219** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:vcc-not-to-5v

El VCC del medidor debe compartir columna con el pin **5V** de la placa.

## hint:gnd-not-to-minus

El GND del medidor debe compartir columna con el cable negro.

## hint:sda-not-on-a4

El SDA del medidor debe compartir columna con el pin **A4** de la placa.

## hint:scl-not-on-a5

El SCL del medidor debe compartir columna con el pin **A5** de la placa.

## hint:vinp-not-to-plus

El VIN+ del medidor debe compartir columna con el cable rojo.

## hint:vinm-not-to-load

El VIN− del medidor debe compartir columna con la resistencia de 330 Ω.

## hint:no-reading

La placa no ha impreso ninguna lectura. Pulsa **Ejecutar** y comprueba los cables del medidor.

## hint:led-lit

La corriente del LED todavía no es la correcta.

## hint:led-not-fed

No llega corriente al LED. El medidor debe estar entre el cable rojo y la resistencia.

## deeper:shunt-resistor

El INA219 tiene una resistencia shunt de 0,1 Ω. 20 mA por 0,1 Ω solo producen una caída de 2 mV. El amplificador del chip es lo bastante sensible para leer eso, y envía la respuesta como un número por I2C. Como el medidor está en el camino de la alimentación, debe soportar toda la corriente de la carga.
