## title

Mide la luz UV

## summary

Un VEML6070 mide la luz ultravioleta, la que quema la piel. Una placa la lee por I2C.

## complete

Tu medidor UV funciona. El VEML6070 envía un número a la placa por I2C. Cuanto mayor es el índice UV, mayor es el número. El módulo no tiene resistencias pull-up propias, así que dos resistencias de 4,7 kΩ mantienen SDA y SCL en alto.

## step:add-uv

Añade un **Sensor UV (VEML6070)**. Su VIN va al pin **5V** de la placa y su GND junto al cable negro. Su SDA va a **A4** y su SCL a **A5**, junto a las dos resistencias de 4,7 kΩ.

## step:read-uv

Pulsa **Ejecutar** y abre el **Monitor Serie**. La placa imprime el nivel de luz UV. Luego selecciona el sensor y sube el **Índice UV** a 11. El nivel sube.

## tip:read-uv

Pulsa **Ejecutar**, luego selecciona el sensor y sube el **Índice UV**.

## hint:needs-uv

Arrastra un **Sensor UV (VEML6070)** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:vin-not-to-5v

El VIN del sensor debe compartir columna con el pin **5V** de la placa.

## hint:gnd-not-to-minus

El GND del sensor debe compartir columna con el cable negro.

## hint:sda-not-on-a4

El SDA del sensor debe compartir columna con el pin **A4** de la placa.

## hint:scl-not-on-a5

El SCL del sensor debe compartir columna con el pin **A5** de la placa.

## hint:no-reading

La placa no ha impreso ninguna lectura UV. Pulsa **Ejecutar** y comprueba los cables del sensor.

## hint:uv-not-raised

El nivel no ha subido. Selecciona el sensor y sube el **Índice UV** a 11 mientras el circuito funciona.

## deeper:uv-index

El índice UV va de 0 a 11 o más. Hasta 2 es bajo. De 3 a 5 es moderado: ponte crema solar. De 8 a 10 es muy alto. El sensor solo ve luz UV, así que una ventana que bloquea los UV le oculta el sol.
