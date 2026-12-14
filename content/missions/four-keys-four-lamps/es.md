## title

Cuatro teclas, cuatro lámparas

## summary

Un teclado 1×4 tiene un cable común y un cable para cada tecla. Cada tecla enciende la lámpara que tiene al lado.

## complete

Cada tecla encendió su propio LED. El cable común va a tierra y cada cable de tecla va a un pin con pull-up. Al pulsar una tecla, su pin se une a tierra, así que el pin lee bajo.

## step:start-board

Una placa de **microcontrolador**, un **teclado 1×4** y cuatro LED están conectados. Pulsa **Ejecutar**. Los LED siguen apagados.

## step:press-key

Selecciona el **teclado** y pulsa la tecla **3**. La placa imprime «Key 3» y se enciende el tercer LED.

## tip:start-board

Pulsa **Ejecutar**.

## tip:press-key

Selecciona el teclado y pulsa la tecla 3.

## hint:needs-keys

Falta el teclado. Arrastra un **teclado de membrana 1×4** desde el cajón **Piezas** hasta el banco y conéctalo a la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:led-lit-early

Un LED está encendido antes de pulsar ninguna tecla. Revisa los cables del teclado.

## hint:key-not-seen

La placa no ha detectado la tecla. Pulsa **Ejecutar**, luego selecciona el teclado y pulsa la tecla **3**. Revisa los cinco cables.

## deeper:pull-up

Los pines de la placa están configurados como INPUT_PULLUP, lo que sube cada uno a 5 V con una resistencia grande dentro del chip. Una tecla pulsada une el pin a tierra, y tierra gana. Así que el pin lee **bajo** mientras la tecla está pulsada.
