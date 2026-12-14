<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **ADC0804** es un convertidor analógico-digital (ADC) de 8 bits. Convierte la tensión entre VIN(+) y VIN(−) en un número de 0 a 255 y pone los ocho bits a la vez en sus pines DB0 a DB7. Es una salida en paralelo: sin bus, solo ocho cables.

Es un chip de 20 pines que funciona a 5 V. Tres líneas de control hablan con la placa. Un pulso en **WR** empieza una lectura, **INTR** pasa a bajo cuando termina, y al poner **RD** en bajo el número aparece en los pines de datos. Para todo esto **CS** tiene que estar en bajo. VREF/2 fija el rango completo: si se deja al aire queda en la mitad de VCC, así que 5 V se lee como 255. Su reloj viene de una resistencia y un condensador en CLK R y CLK IN, y cada lectura tarda unos 100 µs.

Muestra cómo un convertidor entrega su resultado. Con WR unido a INTR, y CS y RD a tierra, funciona solo, y unos LED en sus pines de datos cuentan hacia arriba mientras sube la tensión. Sus salidas llegan a 5 V, que es demasiado para una placa de 3,3 V.
