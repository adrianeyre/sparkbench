## title

Elige un chip de melodía

## summary

Un chip de melodía guarda una canción y la toca solo. El UM66 toca Jingle Bells y el UM3481 toca la Oda a la alegría.

## complete

Tu chip toca su melodía. Guarda la canción dentro y envía cada nota al piezo como una señal rápida de encendido y apagado. Los dos chips necesitan solo tres patas, así que caben en una tarjeta musical. Funcionan con 3 V: más de unos 4,5 V los dañaría.

## step:add-chip

La pila da 3 V, como una pila de botón en una tarjeta. Añade un **chip de melodía**. El **CI de melodía (UM3481)** toca la Oda a la alegría. El **CI de melodía (UM66)** también sirve. Su pata VDD va a + y su pata VSS va a −.

## step:add-piezo

Añade un **disco piezoeléctrico** desde la pata OUT del chip hasta el raíl −. Pulsa **Ejecutar** y activa el sonido.

## hint:needs-chip

Arrastra un **CI de melodía** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:chip-power

La pata VDD del chip debe ir al raíl +.

## hint:chip-ground

La pata VSS del chip debe ir al raíl −.

## hint:needs-piezo

Arrastra un **disco piezoeléctrico** del cajón de **Piezas**.

## hint:piezo-not-on-out

La pata + del piezo debe compartir columna con la pata OUT del chip.

## hint:keep-running

Deja el circuito funcionando un poco más.

## hint:no-sound

El piezo no recibe señal. Comprueba las patas del chip y la pata + del piezo.

## hint:stuck-on

La tensión del piezo nunca baja. Comprueba que su pata − va al raíl −.

## deeper:same-chip-new-tune

Los dos chips son el mismo diseño con una canción distinta grabada. El UM3481 toca algo más rápido, a unos 180 pulsos por minuto. Cada uno consume unos 0,1 mA, así que una pila de botón puede mantenerlos días.
