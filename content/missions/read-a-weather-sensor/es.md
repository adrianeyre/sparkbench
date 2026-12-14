## title

Lee un sensor del tiempo

## summary

Un DHT11 o DHT22 mide la temperatura y la humedad y las envía a una placa por un solo cable.

## complete

Tu sensor del tiempo funciona. El DHT envía a la placa una breve ráfaga de pulsos por su cable DATA, que contiene la temperatura y la humedad. La placa las imprime cada dos segundos. Cuando la temperatura pasa de 28 °C, el programa enciende el LED. Un DHT22 es más preciso que un DHT11.

## step:add-sensor

Añade un sensor **DHT22**. Un **DHT11** hace el mismo trabajo. Su VCC va al pin **5V** de la placa y su GND junto al cable negro. Su DATA va al pin **D2** de la placa.

## step:warm-the-air

Pulsa **Ejecutar** y abre el **Monitor Serie**. La placa imprime la temperatura y la humedad. Selecciona el sensor y sube la **Temperatura** a 30 °C. El LED se enciende.

## tip:warm-the-air

Pulsa **Ejecutar**, luego selecciona el sensor y sube la **Temperatura**.

## hint:needs-sensor

Arrastra un **DHT22** o un **DHT11** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:vcc-not-to-5v

El VCC del sensor debe compartir columna con el pin **5V** de la placa.

## hint:gnd-not-to-minus

El GND del sensor debe compartir columna con el cable negro.

## hint:data-not-on-d2

El DATA del sensor debe compartir columna con el pin **D2** de la placa.

## hint:no-reading

La placa no ha impreso ninguna lectura. Pulsa **Ejecutar**, espera unos segundos y comprueba los tres cables.

## hint:led-lit

La corriente del LED aún no es correcta.

## hint:air-still-cool

El LED está apagado. Selecciona el sensor y sube la **Temperatura** por encima de 28 °C mientras el circuito funciona.

## deeper:dht11-or-dht22

El DHT11 da grados enteros, de 0 a 50 °C, y humedad del 20 al 90 %. El DHT22 da décimas de grado, de −40 a 80 °C, y humedad del 0 al 100 %. Ambos necesitan dos segundos entre lecturas. Sus programas usan la misma biblioteca, pero tú le dices cuál tienes.
