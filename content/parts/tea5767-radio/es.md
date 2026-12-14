<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo TEA5767** es una **radio FM** que una placa sintoniza por **I2C**, en la dirección **0x60**. Para sintonizarla, el programa escribe **5 bytes** con la frecuencia (como número PLL) y ajustes como el silencio y el modo mono; no hay registros a los que apuntar. Al leer 5 bytes de vuelta sabe si está sintonizada, el **nivel de señal** (0–15) y si la emisora está en **estéreo**.

Aquí oye unas cuantas emisoras simuladas en la banda de FM, 87,5–108 MHz. Sintoniza cerca de una y el nivel sube de golpe; entre emisoras solo hay un ruido débil. Una búsqueda encuentra sola la siguiente emisora.

Funciona con **3,3 V o 5 V**, con su amplificador de auriculares y su conector de antena en la placa. Va bien para radios de mesa y receptores con pantalla y botones para sintonizar.
