## title

Vale cualquier condensador grande

## summary

Llena un condensador grande con un pulsador y luego suelta. Mantiene un LED encendido un rato.

## complete

El LED siguió encendido después de soltar. Cualquier condensador polarizado puede guardar carga así: uno normal, un electrolítico de 63 V o de 6,3 V, uno de baja ESR, uno de tántalo o incluso un supercondensador. Mira primero la tensión máxima. Uno de 6,3 V se dañaría con 9 V, por eso este circuito funciona a 5 V.

## step:add-capacitor

Añade cualquier **condensador polarizado** donde se junten las dos resistencias. Un **condensador electrolítico (63 V)** es un buen comienzo. Un **condensador**, un **condensador electrolítico (6,3 V)**, un **condensador de baja ESR**, un **condensador de tántalo** o un **supercondensador** también sirven. Su pata + va junto a las resistencias. Su pata − (la raya) va a −. Pon su **Capacidad** en 1000 µF.

## step:add-led

Añade el **LED** después de la segunda resistencia, con la pata larga junto a la resistencia y la corta a −. Pulsa **Ejecutar**. Selecciona el pulsador y mantén **Mantener pulsado** unos segundos. Luego suelta. El LED sigue encendido y se apaga poco a poco.

## hint:needs-capacitor

Arrastra un condensador polarizado del cajón de **Piezas** a la placa. Vale cualquier tipo.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:capacitor-plus

La pata + del condensador (la larga) debe compartir columna con el extremo de la primera resistencia.

## hint:capacitor-minus

La pata − del condensador (junto a la raya) debe unirse al raíl −.

## hint:led-not-in-place

El LED va de la segunda resistencia a −: pata larga junto a la resistencia.

## hint:led-dark

El LED está apagado. Mantén pulsado el pulsador más tiempo para llenar el condensador y luego suelta. ¿Está la **Capacidad** en 1000 µF?

## deeper:ratings

Todo condensador tiene una tensión máxima. Si te pasas, el condensador falla. Un electrolítico de 6,3 V va bien con 5 V, pero no con 9 V. Uno de 63 V es seguro con ambas, pero es más grande. Los condensadores polarizados también tienen una pata +, que debe mirar a la tensión más alta.
