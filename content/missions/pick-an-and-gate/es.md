## title

Elige una puerta AND

## summary

Cualquier chip AND enciende un LED solo cuando mantienes pulsados los dos pulsadores.

## complete

El chip AND comprobó los dos pulsadores. Mantén pulsado solo uno y el LED sigue apagado. El 74HCT08, el 74LS08 y el CD4081 hacen todos el mismo trabajo, así que cualquiera de ellos habría servido.

## step:add-chip

Dos **pulsadores** y sus resistencias de 10 kΩ están listos. Añade un chip de **puerta AND** sobre la ranura central, junto a los pulsadores. Sirve cualquier chip AND: un 74HCT08, un 74LS08 o un CD4081.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** verde desde la salida del chip hasta el lado −. Pulsa **Ejecutar** y mantén pulsados los dos botones con **Mantener pulsado**. El LED se enciende.

## hint:needs-gate

Arrastra el chip de puerta desde el cajón **Piezas** hasta la ranura central de la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:led-off-when-it-should-be-on

El LED está apagado. Comprueba que el chip tenga alimentación, que esté donde lo muestra la pista fantasma y que el LED esté en el sentido correcto.

## deeper:many-chips

El mismo trabajo viene en varios chips. El **74HCT08** y el **74LS08** son chips de la serie 74 de dos familias distintas. El **CD4081** es un chip de la serie 4000. Necesitan tensiones de alimentación ligeramente distintas y dan un nivel alto ligeramente distinto, pero cada uno tiene cuatro puertas AND dentro.
