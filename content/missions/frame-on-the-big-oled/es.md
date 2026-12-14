## title

Un marco en el OLED grande

## summary

El OLED de 1,3 pulgadas se parece a los pequeños, pero tiene un chip distinto por dentro. Conéctalo y dibuja un marco, un círculo y una etiqueta.

## complete

La imagen queda en el centro. La pantalla tiene un chip SH1106, así que el Programa usa la biblioteca SH1106. La biblioteca más antigua dibujaría la misma imagen un poco desplazada hacia un lado.

## step:add-oled

La placa tiene un Programa en **C** que dibuja un marco y un círculo. Selecciona la placa para leerlo.

Añade la **Pantalla OLED de 1,3" (SH1106)**. Conecta **GND** a **GND**, **VCC** a **5V**, **SDA** a **A4** y **SCL** a **A5**.

## step:run-it

Pulsa **Ejecutar**. El marco encaja en la pantalla, con el círculo y la palabra **SH1106** en el centro.

## tip:run-it

Pulsa **Ejecutar** y mira el OLED.

## hint:needs-oled

Arrastra una **Pantalla OLED de 1,3" (SH1106)** desde el cajón **Piezas**.

## hint:oled-not-wired

La OLED necesita cuatro cables: **GND** a **GND**, **VCC** a **5V**, **SDA** a **A4** y **SCL** a **A5**.

## hint:oled-blank

La pantalla aún no muestra la etiqueta. Comprueba que **SDA** y **SCL** no estén cambiados y luego pulsa **Ejecutar**.

## deeper:chips

El chip SSD1306 tiene 128 columnas de memoria. El SH1106 tiene 132, y la pantalla muestra las 128 del medio. Un Programa para el chip equivocado empieza dos columnas demasiado pronto, así que la imagen se desplaza. Por eso el Programa nombra su chip.
