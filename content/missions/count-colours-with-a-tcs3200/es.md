## title

Contar colores con un TCS3200

## summary

Un TCS3200 convierte cada color de luz en un tren de pulsos. Una placa los cronometra y enciende el LED del color más fuerte.

## complete

Tu sensor de color funciona. El TCS3200 tiene cuatro filtros de color. La placa elige uno con los pines S2 y S3 y mide cuánto tiempo se queda OUT en bajo. Un pulso más corto significa más de ese color. La placa enciende el LED rojo, verde o azul para el más fuerte.

## step:add-sensor

Añade un **Sensor de color TCS3200**. Sus pines S0, S1, S2 y S3 van a los pines **D4**, **D5**, **D6** y **D7** de la placa. Su OUT va a **D8**. Su VCC va al pin **5V** de la placa y su GND junto al cable negro.

## step:show-red

Pulsa **Ejecutar**. La placa imprime la longitud de pulso de cada color. Luego selecciona el sensor y elige el ajuste **Tomate maduro** para su **Color**. El LED rojo se enciende.

## tip:show-red

Pulsa **Ejecutar**, luego selecciona el sensor y elige el ajuste **Tomate maduro** para **Color**.

## hint:needs-sensor

Arrastra un **Sensor de color TCS3200** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:vcc-not-to-5v

El VCC del sensor debe compartir columna con el pin **5V** de la placa.

## hint:gnd-not-to-minus

El GND del sensor debe compartir columna con el cable negro.

## hint:s0-not-on-d4

El S0 del sensor debe compartir columna con el pin **D4** de la placa.

## hint:s3-not-on-d7

El S3 del sensor debe compartir columna con el pin **D7** de la placa.

## hint:out-not-on-d8

El OUT del sensor debe compartir columna con el pin **D8** de la placa.

## hint:no-reading

La placa no ha impreso ninguna lectura de color. Pulsa **Ejecutar** y comprueba los cables del sensor.

## hint:red-lit

La corriente del LED rojo aún no es correcta.

## hint:colour-not-red

El LED rojo está apagado. Selecciona el sensor y elige el ajuste **Tomate maduro** para **Color** mientras el circuito funciona.

## deeper:pulse-timing

El TCS3200 convierte la luz en una onda cuadrada. Cuanta más luz del color elegido, más rápida es la onda. Los pines S0 y S1 reducen la escala de la onda para que una placa pueda seguirla. La placa mide cuánto tiempo se queda OUT en bajo: un pulso corto es una onda rápida, y una onda rápida es un color fuerte.
