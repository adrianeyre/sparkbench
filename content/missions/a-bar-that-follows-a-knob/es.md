## title

Una barra que sigue a un mando

## summary

Una tira de 8 LED direccionables forma un gráfico de barras. Cuanto más giras el mando, más LED se encienden.

## complete

La barra sigue al mando. La tira es una larga cadena de LED en un solo cable de datos. Las tiras más largas funcionan igual, pero necesitan mucha más corriente de la alimentación.

## step:add-strip

Una fuente USB da 5 V al raíl rojo, y un mando ya está conectado a **A0**. La placa tiene un Programa en **C** que enciende una barra. Selecciona la placa para leerlo.

Añade la **tira de LED RGB**, con una **resistencia de 330 Ω** de **D6** a su **DIN**. Añade un **condensador de 1000 µF** entre los raíles. Conecta **VCC** de la tira a **+** y **GND** a **−**.

## step:turn-it

Pulsa **Ejecutar**. Con el mando en el medio, se enciende más o menos la mitad de los LED en una barra verde. Gira el mando arriba y abajo: la barra crece y se encoge.

## tip:turn-it

Pulsa **Ejecutar** y luego gira el mando.

## hint:needs-strip

Arrastra una **tira de LED RGB** desde el cajón **Piezas**.

## hint:strip-not-powered

La tira necesita **VCC** en el raíl rojo **+** y **GND** en el raíl azul **−**.

## hint:needs-capacitor

Añade un **condensador de 1000 µF** entre los raíles: **+** con **+**, **−** con **−**.

## hint:strip-dark

Hay muy pocos LED encendidos. Comprueba que el pin central del mando va a **A0**. Comprueba que la **resistencia de 330 Ω** va de **D6** a **DIN**, no a **DOUT**.

## deeper:current

Cada LED puede tomar unos 60 mA en blanco total. Ocho LED podrían tomar casi medio amperio, y una tira de 60 LED podría tomar 3,6 A. El Programa pone un brillo bajo, y las tiras largas necesitan su propia fuente de alimentación, no la placa.
