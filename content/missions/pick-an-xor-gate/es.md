## title

Elige una puerta XOR

## summary

Cualquier chip XOR enciende un LED cuando los dos pulsadores son distintos.

## complete

XOR significa “O exclusivo”. El LED se enciende cuando se mantiene pulsado exactamente un pulsador. Si se mantienen los dos, o ninguno, sigue apagado. La 74HCT86 y la CD4070 funcionan así.

## step:add-chip

Dos **pulsadores** y sus resistencias de 10 kΩ están listos. Añade un chip de **puerta XOR** sobre la ranura central, junto a los pulsadores. Sirve cualquier chip XOR: una 74HCT86 o una CD4070.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** verde desde la salida del chip hasta el lado −. Pulsa **Ejecutar** y mantén solo el primer pulsador. El LED se enciende.

## hint:needs-gate

Arrastra el chip de puerta del cajón de **Piezas** a la ranura central de la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Arrastra un LED del cajón de **Piezas**.

## hint:led-off-when-it-should-be-on

El LED está apagado. Comprueba que el chip tiene alimentación, que está donde muestra la pista fantasma y que el LED mira hacia el lado correcto.

## deeper:checking-bits

XOR te dice cuándo dos bits son distintos. Los ordenadores la usan para sumar bits y para comprobar que dos números coinciden: si todas las salidas XOR están en bajo, los números son iguales.
