## title

Medidor con mando en una OLED pequeña

## summary

Un mando fija un número de 0 a 1023. Muéstralo en una OLED estrecha de solo 32 puntos de alto, con una barra que se llena al compás.

## complete

La pantallita sigue al mando. Cualquier OLED con este cableado funcionaría: todas comparten cuatro cables, alimentación, masa, SCL y SDA, y el programa elige el tamaño de la pantalla.

## step:add-oled

La placa tiene un programa en **C**, y un mando ya está conectado a **A0**. Selecciona la placa para leer el programa.

Añade una **OLED 128×32**. Cualquier OLED pequeña del cajón **Piezas** sirve, pero usa esta. Conecta **GND** a **GND**, **VCC** a **5V**, **SDA** a **A4** y **SCL** a **A5**.

## step:turn-it

Pulsa **Ejecutar**. El número y la barra siguen al mando. Gira el mando al máximo: la barra llena la pantalla.

## tip:turn-it

Pulsa **Ejecutar** y luego sube el mando.

## hint:needs-oled

Arrastra una **OLED 128×32** desde el cajón **Piezas**.

## hint:oled-not-wired

La OLED necesita cuatro cables: **GND** a **GND**, **VCC** a **5V**, **SDA** a **A4** y **SCL** a **A5**.

## hint:oled-blank

La pantalla todavía no muestra nada. Comprueba que **SDA** y **SCL** no estén cambiados y pulsa **Ejecutar**.

## deeper:sizes

La OLED 128×32 tiene 128 puntos de ancho y 32 de alto: la mitad de altura que la común de 128×64. Usa el mismo chip y los mismos cuatro cables. Solo cambia el programa: dice 32 en lugar de 64.
