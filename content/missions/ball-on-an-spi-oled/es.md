## title

Una pelota en el OLED SPI

## summary

Este OLED tiene siete pines, no cuatro. Conéctalo a los pines SPI de la placa y haz rodar una pelota por la pantalla.

## complete

La pelota rueda. SPI usa un cable de reloj y un cable de datos, más otros tres: uno para elegir la pantalla, otro para decir «esto es un comando o un punto» y otro para reiniciarla. Es más rápido que I2C, pero necesita más cables.

## step:add-power

La placa tiene un programa en **C** que hace rodar una pelota. Selecciona la placa para leerlo.

Añade la **Pantalla OLED (SPI, 7 pines)**. Conecta **GND** a **GND** y **VCC** a **5V**. Luego los cinco cables de señal. **SCK** (el reloj) va a **D13** y **MOSI** (los datos) a **D11**. **CS** va a **D10**, **DC** a **D9** y **RES** a **D8**.

## step:run-it

Pulsa **Ejecutar**. La pelota rueda por la pantalla.

## tip:run-it

Pulsa **Ejecutar** y mira el OLED.

## hint:needs-oled

Arrastra una **Pantalla OLED (SPI, 7 pines)** del cajón de **Piezas**.

## hint:oled-not-powered

El OLED necesita **GND** en **GND** y **VCC** en **5V**.

## hint:oled-not-wired

Comprueba los cinco cables de señal: **SCK** a **D13**, **MOSI** a **D11**, **CS** a **D10**, **DC** a **D9** y **RES** a **D8**.

## hint:oled-blank

La pantalla aún no muestra nada. Comprueba que **SCK** y **MOSI** no estén intercambiados y pulsa **Ejecutar**.

## deeper:spi

En SPI la placa, el maestro, envía bits por MOSI, y un pulso en SCK dice «lee uno ahora». La selección de chip, CS, baja para despertar solo esta pantalla, así que varias piezas pueden compartir SCK y MOSI.
