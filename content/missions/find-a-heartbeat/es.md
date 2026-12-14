## title

Encuentra un latido

## summary

Un MAX30102 lanza luz a la yema de un dedo y vigila cómo se atenúa con cada latido. Una placa cuenta los latidos.

## complete

Tu monitor de pulso funciona. La sangre absorbe más luz cada vez que el corazón la empuja por tu dedo. El MAX30102 envía las lecturas de luz a la placa por I2C. La placa encuentra los valles, mide el tiempo entre ellos e imprime los latidos por minuto.

## step:add-sensor

Añade un **sensor de ritmo cardíaco MAX30102**. Su VIN va al pin **5V** de la placa y su GND junto al cable negro. Su SDA va a **A4** y su SCL a **A5**.

## step:put-a-finger-on

Pulsa **Ejecutar** y abre el **Monitor Serie**. Selecciona el sensor y activa **Dedo sobre el sensor**. Tras unos latidos, la placa imprime los latidos por minuto.

## tip:put-a-finger-on

Pulsa **Ejecutar**, luego selecciona el sensor y activa **Dedo sobre el sensor**.

## hint:needs-sensor

Arrastra un **sensor de ritmo cardíaco MAX30102** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:vin-not-to-5v

El VIN del sensor debe compartir columna con el pin **5V** de la placa.

## hint:gnd-not-to-minus

El GND del sensor debe compartir columna con el cable negro.

## hint:sda-not-on-a4

El SDA del sensor debe compartir columna con el pin **A4** de la placa.

## hint:scl-not-on-a5

El SCL del sensor debe compartir columna con el pin **A5** de la placa.

## hint:no-beats

La placa aún no ha encontrado un latido. Pulsa **Ejecutar**, activa **Dedo sobre el sensor** y espera unos segundos.

## deeper:red-and-infrared

El MAX30102 tiene un LED rojo y un LED infrarrojo. La sangre que lleva oxígeno los absorbe de forma distinta. Comparar las dos lecturas puede mostrar cuánto oxígeno lleva la sangre. Esta Misión solo cuenta latidos con la luz infrarroja.
