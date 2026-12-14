## title

Elige una NAND Schmitt

## summary

Un intermitente con NAND Schmitt que solo funciona mientras su interruptor está encendido.

## complete

El interruptor es la habilitación de la puerta. Con él encendido, la NAND actúa como inversor y el intermitente funciona. Con él apagado, la salida se queda en alto y el LED sigue apagado. El 74HC132 y el CD4093 funcionan así.

## step:add-chip

Un **interruptor de palanca** y su resistencia de 10 kΩ están listos. Añade un chip de **puerta NAND Schmitt** atravesando el hueco central, junto al interruptor. Vale cualquiera de los dos: un 74HC132 o un CD4093.

## step:add-timing

Añade una **resistencia** de 47 kΩ desde la salida de la puerta hasta su segunda entrada. Añade un **condensador** de 10 µF desde esa entrada hasta el lado −, con la pata + en la entrada. Añade un **LED** azul y una **resistencia** de 330 Ω desde el lado + hasta la salida. Selecciona el interruptor y marca **Interruptor encendido**. Pulsa **Ejecutar**.

## hint:needs-gate

Arrastra el chip NAND Schmitt desde el cajón **Piezas** hasta el hueco central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-resistor

Arrastra las resistencias desde el cajón **Piezas**.

## hint:needs-capacitor

Arrastra un condensador desde el cajón **Piezas**.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:keep-running

Déjalo en marcha un par de segundos para verlo parpadear.

## hint:never-on

El LED no se ha encendido. ¿Está marcado **Interruptor encendido**, y mira el LED en la dirección correcta?

## hint:never-off

El LED se queda encendido. Comprueba que la resistencia y el condensador estén en 47 kΩ y 10 µF.

## deeper:enable

Una puerta NAND con una entrada mantenida en alto actúa como una puerta NOT. Con esa entrada en bajo, la salida se queda atascada en alto. Así que la segunda entrada es una **habilitación**: deja correr el reloj o lo detiene.
