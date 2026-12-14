## title

Elige una puerta OR

## summary

Cualquier chip OR enciende un LED cuando mantienes pulsado cualquiera de los pulsadores.

## complete

El chip OR enciende el LED cuando se aprieta cualquiera de los pulsadores. Un timbre con dos puertas funciona así. El 74HCT32, el 74LS32 y el CD4071 dan las mismas respuestas.

## step:add-chip

Dos **pulsadores** y sus resistencias de 10 kΩ están listos. Añade un chip de **puerta OR** a través del hueco central, junto a los pulsadores. Vale cualquier chip OR: un 74HCT32, un 74LS32 o un CD4071.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** verde desde la salida del chip hasta el lado −. Pulsa **Ejecutar** y mantén pulsado solo el primer pulsador. El LED se enciende.

## hint:needs-gate

Arrastra el chip de puerta del cajón de **Piezas** al hueco central de la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón de **Piezas**.

## hint:led-off-when-it-should-be-on

El LED está apagado. Comprueba que el chip tiene alimentación, que está donde muestra la pista fantasma y que el LED mira hacia el lado correcto.

## deeper:truth-table

OR está en alto cuando cualquier entrada está en alto:

- A bajo, B bajo: bajo
- A alto, B bajo: alto
- A bajo, B alto: alto
- A alto, B alto: alto
