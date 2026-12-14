## title

Una pantalla de teléfono de los noventa

## summary

La pantalla Nokia 5110 es diminuta, gris y muy barata. Funciona a 3,3 V, así que aliméntala desde el pin de 3,3 V de la placa y muestra un título.

## complete

La vieja pantalla de teléfono funciona. Tiene 84 puntos de ancho y 48 de alto, y solo funciona a 3,3 V. Su pin de luz de fondo es un LED, así que comparte los mismos 3,3 V.

## step:add-power

La placa tiene un Programa en **C** que escribe un título. Selecciona la placa para leerlo.

Añade la pantalla **Nokia 5110**. Conecta **GND** a **GND**. Conecta **VCC** y **LIGHT** al pin **3V3** de la placa, no a **5V**. Luego los cinco cables de señal. **SCK** va a **D13** y **MOSI** a **D11**. **CS** va a **D4**, **DC** a **D5** y **RES** a **D3**.

## step:run-it

Pulsa **Ejecutar**. Aparece el título, con una línea debajo.

## tip:run-it

Pulsa **Ejecutar** y mira la pantalla.

## hint:needs-screen

Arrastra una pantalla **Nokia 5110** desde el cajón **Piezas**.

## hint:screen-not-powered

La pantalla necesita **GND** en **GND**, y **VCC** y **LIGHT** los dos en **3V3**.

## hint:screen-not-wired

Comprueba los cinco cables de señal: **SCK** a **D13**, **MOSI** a **D11**, **CS** a **D4**, **DC** a **D5** y **RES** a **D3**.

## hint:screen-blank

La pantalla aún no muestra ningún título. Necesita **3V3**, no **5V**, así que comprueba sus cables de alimentación. Luego pulsa **Ejecutar**.

## deeper:voltage

El chip 5110 está hecho para 3,3 V. Con 5 V puede dañarse. Esta placa da 5 V también en sus pines de señal, lo que los montadores reales arreglan con resistencias que rebajan la señal. El simulador es más amable que la realidad.
