## title

Una cruz en una cuadrícula de LED

## summary

Una cuadrícula de 8×8 tiene 64 LED direccionables. Dibuja una diagonal roja y una azul que formen una cruz.

## complete

La cruz está dibujada. Los 64 LED están en una sola cadena larga que serpentea de ida y vuelta, así que una de cada dos filas va al revés. Una pequeña función del programa convierte una x y una y en el lugar del LED en la cadena.

## step:add-grid

Una fuente USB da 5 V al raíl rojo. La placa tiene un programa en **C** que dibuja dos diagonales. Selecciona la placa para leerlo.

Añade la **Matriz de LED RGB 8×8**, con una **resistencia de 330 Ω** de **D6** a su **DIN**. Añade un **condensador de 1000 µF** entre los raíles. Conecta **VCC** de la cuadrícula a **+** y **GND** a **−**.

## step:run-it

Pulsa **Ejecutar**. Una diagonal roja y una azul se cruzan en el centro. Hay dieciséis LED encendidos.

## tip:run-it

Pulsa **Ejecutar** y mira la cuadrícula.

## hint:needs-grid

Arrastra una **Matriz de LED RGB 8×8** del cajón de **Piezas**.

## hint:grid-not-powered

La cuadrícula necesita **VCC** en el raíl rojo **+** y **GND** en el raíl azul **−**.

## hint:needs-capacitor

Añade un **condensador de 1000 µF** entre los raíles: **+** a **+**, **−** a **−**.

## hint:grid-dark

La cuadrícula está apagada. Comprueba que la **resistencia de 330 Ω** va de **D6** a **DIN**, no a **DOUT**. Luego pulsa **Ejecutar**.

## deeper:snake

Cablear la cadena como una serpiente ahorra cables largos: el final de una fila queda justo al lado del principio de la siguiente. El coste está en el programa. En las filas impares el número del LED va de derecha a izquierda, así que la función cuenta hacia atrás desde el final de la fila.
