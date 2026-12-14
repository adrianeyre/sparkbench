## title

Barras de color en una TFT pequeña

## summary

La TFT de 1,8 pulgadas muestra color. Conéctala y dibuja tres barras: roja, verde y azul.

## complete

Tres barras de color. Cada punto recibe 16 bits: cinco para el rojo, seis para el verde y cinco para el azul. Cualquier TFT pequeña con este cableado hace el mismo trabajo, y solo cambia la biblioteca del Programa.

## step:add-power

La placa tiene un Programa en **C** que dibuja las barras. Selecciona la placa para leerlo.

Añade la **TFT de 1,8"**. Cualquier TFT del cajón **Piezas** comparte estos Pines, pero usa esta. Conecta **GND** a **GND**. Conecta **VCC** y **LED** (la luz de fondo) a **5V**. Luego los cinco cables de señal. **SCK** va a **D13** y **MOSI** a **D11**. **CS** va a **D10**, **DC** a **D9** y **RESET** a **D8**.

## step:run-it

Pulsa **Ejecutar**. Aparecen tres barras de color: roja, verde y azul.

## tip:run-it

Pulsa **Ejecutar** y mira la TFT.

## hint:needs-tft

Arrastra una **TFT de 1,8"** desde el cajón **Piezas**.

## hint:tft-not-powered

La TFT necesita **GND** en **GND**, y **VCC** y **LED** ambos en **5V**.

## hint:tft-not-wired

Revisa los cinco cables de señal: **SCK** a **D13**, **MOSI** a **D11**, **CS** a **D10**, **DC** a **D9** y **RESET** a **D8**.

## hint:tft-blank

La pantalla aún no muestra barras. Comprueba que **SCK** y **MOSI** no estén intercambiados y luego pulsa **Ejecutar**.

## deeper:rgb565

Un punto de color son 16 bits: 5 para el rojo, 6 para el verde y 5 para el azul. El verde recibe el bit extra porque nuestros ojos distinguen mejor los verdes. Eso da 65 536 colores.
