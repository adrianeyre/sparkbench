## title

Un riel estable

## summary

Un regulador convierte una tensión alta y oscilante en otra más baja y estable. Construye un riel a partir de una fuente de 18 V.

## complete

El regulador bajó 18 V a una tensión más baja y estable, y el LED se encendió con ella. Un 7805 da 5 V, un 7812 da 12 V y un AMS1117 da 3,3 V. La tensión sobrante se convierte en calor dentro del regulador. Los dos condensadores suavizan las ondulaciones.

## step:add-regulator

La fuente da 18 V. Añade un **regulador**. Sirve cualquiera, como el **7805**, el **7812** o el **AMS1117**. Conecta su pata **IN** al riel + y su pata **GND** al riel −. Deja **OUT** libre.

## step:add-lamp

Añade una **resistencia** y un **LED rojo** después de la pata **OUT**. Pon la resistencia en 1 kΩ. Pon la pata corta del LED en el riel −. Pulsa **Ejecutar**. El LED se enciende y la salida queda bastante por debajo de 18 V.

## step:add-capacitors

Añade dos **condensadores electrolíticos de 63 V** para suavizar el riel. 18 V serían demasiado para uno pequeño de 16 V. Pon uno entre **IN** y **GND**, y otro entre **OUT** y **GND**. Sus patas largas van a la tensión más alta. Pon el de **IN** en 100 µF y el de **OUT** en 1 µF. Pulsa **Ejecutar**.

## hint:needs-regulator

Arrastra un **regulador** desde el cajón **Piezas** hasta la placa.

## hint:input-not-wired

La pata **IN** del regulador debe ir al riel +.

## hint:ground-not-wired

La pata **GND** del regulador debe ir al riel −.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Añade un **LED** después de la pata **OUT** del regulador.

## hint:output-voltage

La salida del regulador no es la correcta. Comprueba que sus tres patas estén conectadas.

## hint:output-low

Casi no sale tensión. Comprueba que **IN** esté en el riel + y **GND** en el riel −.

## hint:output-high

La salida es tan alta como la fuente. Comprueba que **OUT** sea la pata que alimenta el LED.

## hint:led-current

La corriente del LED no es la correcta. ¿Está la resistencia en 1 kΩ?

## hint:led-dark

El LED está apagado. ¿Está del lado correcto y conectado a la pata **OUT**?

## hint:needs-capacitors

Añade dos **condensadores**, uno a cada lado del regulador.

## hint:cap-not-wired

La pata corta de cada condensador va al riel −.

## deeper:wasted-heat

Un regulador lineal quema lo que no usa. Un 7805 con 18 V reduce 13 V. Con 100 mA de corriente, son 13 × 0,1 = 1,3 W de calor. Por eso una caída grande desperdicia energía y se calienta.

## deeper:dropout

Un regulador necesita que su entrada esté un poco por encima de su salida para funcionar. Un 7805 necesita unos 7 V de entrada. Los reguladores de baja caída, como el LM2940, el LP2950 y el AMS1117, se las arreglan con mucho menos.
