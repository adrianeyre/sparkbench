## title

Un cronómetro de cuatro dígitos

## summary

Cuenta minutos y segundos en una pantalla de cuatro dígitos, con dos puntos en el medio. Solo tiene dos cables de señal.

## complete

El cronómetro cuenta. Los dos cables parecen I2C, pero no lo son: el chip TM1637 tiene su propia señal sencilla, así que sirven dos pines cualquiera de la placa.

## step:add-display

La placa tiene un Programa en **C** que cuenta los segundos desde que arrancó. Selecciona la placa para leerlo.

Añade el **display de 4 dígitos TM1637**. Conecta **GND** a **GND**, **VCC** a **5V**, **CLK** a **D2** y **DIO** a **D3**.

## step:run-it

Pulsa **Ejecutar**. Los dígitos cuentan hacia arriba, con dos puntos entre los minutos y los segundos.

## tip:run-it

Pulsa **Ejecutar** y mira los dígitos.

## hint:needs-display

Arrastra un **display de 4 dígitos TM1637** desde el cajón **Piezas**.

## hint:display-not-wired

El display necesita cuatro cables: **GND** a **GND**, **VCC** a **5V**, **CLK** a **D2** y **DIO** a **D3**.

## hint:display-dark

El display está apagado. Comprueba que **CLK** y **DIO** no estén intercambiados y luego pulsa **Ejecutar**.

## deeper:segments

Cada dígito son siete segmentos, más un punto. El chip mantiene encendidos todos los segmentos por ti, un dígito cada vez, muy rápido. La placa solo envía un número de vez en cuando. Los dos puntos son un segmento más, que se enciende con un bit del número.
