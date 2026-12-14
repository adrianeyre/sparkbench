## title

Elige un biestable JK

## summary

Con J y K en alto, un biestable JK cambia de estado en cada flanco del reloj.

## complete

Cada toque cambió el LED: encendido, luego apagado, luego encendido otra vez. Con J y K ambos en alto, el biestable JK alterna. El 74HCT112 y el 74LS112 contienen dos de estos cada uno.

## step:add-chip

Un **pulsador** está listo para hacer de reloj. Añade un chip **biestable JK** a lo ancho del hueco central, junto a él. Sirve cualquiera: un 74HCT112 o un 74LS112.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** rojo desde la salida Q hasta el lado −. Pulsa **Ejecutar**. Toca el botón una vez con **Mantener pulsado**. El LED se enciende. Toca otra vez y se apaga.

## hint:needs-chip

Arrastra el chip biestable JK desde el cajón **Piezas** hasta el hueco central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:did-not-toggle

El LED está apagado. Toca el botón del reloj una vez y suéltalo. Este chip cambia cuando el reloj baja, al soltar.

## deeper:toggle

Un biestable JK tiene dos entradas de control. J=1, K=0 pone Q en alto. J=0, K=1 lo pone en bajo. J=1, K=1 lo **alterna**. Este chip reacciona cuando el reloj baja de alto a bajo.
