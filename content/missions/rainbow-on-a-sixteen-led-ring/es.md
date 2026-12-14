## title

Arcoíris en un anillo de 16 LED

## summary

Convierte un anillo de 16 LED direccionables en un arcoíris que gira. Un solo cable de datos fija el color de cada LED.

## complete

El arcoíris gira. Cada LED pasa los datos al siguiente, así que un cable llega a los dieciséis. Cualquier pieza de LED direccionable funciona igual: solo cambia el número de LED.

## step:add-ring

Una fuente USB da 5 V al riel rojo, y la placa toma su energía de ahí. La placa tiene un Programa en **C** que hace un arcoíris. Selecciona la placa para leerlo.

Añade el **anillo de LED RGB (16 LED)**, con una **resistencia de 330 Ω** de **D6** a su **DIN**. Añade un **condensador de 1000 µF** entre los rieles. Conecta **VCC** del anillo a **+** y **GND** a **−**.

## step:run-it

Pulsa **Ejecutar**. Los dieciséis LED se encienden, en todos los colores del arcoíris, y los colores giran alrededor del anillo.

## tip:run-it

Pulsa **Ejecutar** y mira el anillo.

## hint:needs-ring

Arrastra un **anillo de LED RGB (16 LED)** desde el cajón **Piezas**.

## hint:ring-not-powered

El anillo necesita **VCC** en el riel rojo **+** y **GND** en el riel azul **−**.

## hint:needs-capacitor

Añade un **condensador de 1000 µF** entre los rieles: **+** con **+**, **−** con **−**.

## hint:ring-dark

El anillo sigue apagado. Comprueba que la **resistencia de 330 Ω** va de **D6** a **DIN**, no a **DOUT**. Luego pulsa **Ejecutar**.

## deeper:hue

El Programa elige un color para cada LED según su matiz, un número de 0 a 255 que recorre la rueda de color. El LED 0 recibe el número de inicio y cada LED siguiente recibe 16 más. Cada vuelta, el número de inicio avanza un poco, y el arcoíris gira.
