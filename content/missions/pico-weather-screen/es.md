<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Una pantalla del tiempo con Pico en Python

## summary

Construye una pequeña pantalla del tiempo: un programa en Python en la placa estilo Pico lee un DHT22 y lo muestra en una pantalla OLED.

## complete

Tu pantalla del tiempo funciona. Un sensor, una pantalla y unas pocas líneas de Python: así es como un termostato de casa te muestra cómo está la habitación.

## step:add-sensor

La **placa estilo Pico** tiene cargado un programa en **Python**. Selecciona la placa para leerlo. Cada dos segundos le pide a un **DHT22** la temperatura y la humedad (lo húmedo que está el aire), y luego las dibuja en una pantalla.

Primero añade el **DHT22**. Conecta su **VCC** a **3V3**, su **DATA** a **GP15** y su **GND** a **GND**.

## step:add-screen

Ahora añade la **pantalla OLED**. Habla por **I2C**: dos Cables, **SDA** para los datos y **SCL** para el reloj. Conecta **GND** a **GND**, **VCC** a **3V3**, **SCL** a **GP5** y **SDA** a **GP4**.

## step:run-it

Pulsa **Ejecutar**. Al poco rato, la pantalla muestra la temperatura y la humedad. Selecciona el DHT22 y cambia su **Temperatura**: la pantalla cambia también dos segundos después.

## tip:run-it

Pulsa **Ejecutar** y mira la pantalla OLED.

## hint:sensor-not-wired

El DHT22 tiene tres Cables que conectar: **VCC** a **3V3**, **DATA** a **GP15** y **GND** a **GND**. Su tercer pin se queda vacío.

## hint:screen-not-wired

La pantalla necesita cuatro Cables: **GND** a **GND**, **VCC** a **3V3**, **SCL** a **GP5** y **SDA** a **GP4**. Comprueba que SDA y SCL no estén cambiados.

## hint:screen-blank

La pantalla todavía no muestra ninguna lectura. Déjala funcionar un momento. Si sigue en blanco, lee el error debajo del código: dice qué línea falló.

## deeper:one-wire

El DHT22 envía toda su lectura por un solo Cable DATA: 40 bits, hechos de pulsos cortos y largos. `sensor.measure()` pide una lectura y descifra los pulsos. El sensor necesita unos dos segundos entre lecturas, así que el programa duerme dos segundos.

## deeper:i2c

I2C deja que muchos componentes compartan los mismos dos Cables. Cada uno tiene una dirección, y la pantalla responde a 0x3C. El programa nunca la nombra: `SSD1306_I2C` usa 0x3C a menos que le des otra.
