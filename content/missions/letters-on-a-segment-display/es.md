## title

Letras en un display de segmentos

## summary

Siete segmentos solo pueden dibujar unas pocas letras. Un display de 14 segmentos puede deletrear palabras de verdad. Haz que diga COOL.

## complete

El display deletrea COOL. Catorce segmentos por carácter bastan para todo el alfabeto, y un pequeño chip en la parte de atrás, el HT16K33, recibe las letras por I2C.

## step:add-display

La placa tiene un programa en **C** que escribe cuatro letras. Selecciona la placa para leerlo.

Añade el **display de 14 segmentos**. Conecta **GND** a **GND**, **VCC** a **5V**, **SDA** a **A4** y **SCL** a **A5**.

## step:run-it

Pulsa **Ejecutar**. El display deletrea **COOL**. Cambia una letra en el programa y vuelve a ejecutarlo.

## tip:run-it

Pulsa **Ejecutar** y lee el display.

## hint:needs-display

Arrastra un **display de 14 segmentos** desde el cajón **Piezas**.

## hint:display-not-wired

El display necesita cuatro cables: **GND** a **GND**, **VCC** a **5V**, **SDA** a **A4** y **SCL** a **A5**.

## hint:display-dark

El display está oscuro. Comprueba que **SDA** y **SCL** no estén cambiados. El programa lo busca en la dirección 0x70, así que no toques su ajuste **Dirección**.

## deeper:address

En I2C cada pieza tiene una dirección, como el número de una casa. Este display empieza en 0x70, y sus pads de soldadura pueden subirlo hasta 0x77. El programa tiene que pedir el número correcto, o nadie responde.
