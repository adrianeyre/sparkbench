## title

Elige una puerta de tres entradas

## summary

Una AND de tres entradas solo enciende un LED cuando los tres pulsadores están apretados.

## complete

La AND de 3 entradas necesita los tres pulsadores. Mantén solo dos y el LED sigue apagado. El 74HC10 (NAND) y el 74HC27 (NOR) también tienen tres entradas, pero responden distinto.

## step:add-chip

Tres **pulsadores** y sus resistencias de 10 kΩ están listos. Añade un chip de puerta de tres entradas a través del hueco central. Esta misión usa el de AND, el 74HC11. El 74HC10 y el 74HC27 están en el mismo grupo.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** verde desde la salida del chip hasta el lado −. Pulsa **Ejecutar** y mantén pulsados los tres pulsadores. El LED se enciende.

## hint:needs-gate

Arrastra el chip de puerta de 3 entradas del cajón de **Piezas** al hueco central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón de **Piezas**.

## hint:led-off-when-it-should-be-on

El LED está apagado. Mantén pulsados los tres pulsadores y comprueba que el chip es el de AND (74HC11).

## deeper:wider

Una puerta con más entradas solo hace más preguntas. La NAND de 3 entradas está en bajo solo cuando las tres están en alto. La NOR de 3 entradas está en alto solo cuando las tres están en bajo.
