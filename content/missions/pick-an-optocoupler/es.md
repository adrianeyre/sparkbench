## title

Elegir un optoacoplador

## summary

Un optoacoplador pasa una señal con luz, así que no hay cable entre los dos lados.

## complete

El botón encendió un LED diminuto dentro del chip. Su luz activó un transistor del otro lado, que encendió tu LED. El TLP521, el LTV817, el 4N25 y el 4N35 hacen todos esto. El 4N25 y el 4N35 tienen seis Pines, así que comprueba dónde están los Pines de salida.

## step:add-chip

Un **pulsador** y una resistencia de 1 kΩ están listos en el lado de entrada. Añade un chip **optoacoplador** a través del hueco central, junto a ellos. Sirve cualquiera: un TLP521, un LTV817, un 4N25 o un 4N35.

## step:add-led

Añade una **resistencia** de 1 kΩ y un **LED** verde desde el lado + hasta la salida del chip. Pulsa **Ejecutar** y mantén el botón con **Mantener pulsado**. El LED se enciende.

## hint:needs-chip

Arrastra el chip optoacoplador desde el cajón **Piezas** hasta el hueco central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:led-off-when-pressed

El LED está apagado. Mantén el botón y comprueba que la pata corta del LED une con el Pin de salida del chip.

## deeper:isolation

Los dos lados de un optoacoplador están **aislados**: solo la luz cruza el hueco. Eso evita que un lado ruidoso o de alta tensión dañe uno delicado. El 4N35 deja pasar más corriente que el 4N25, con la misma corriente de entrada.
