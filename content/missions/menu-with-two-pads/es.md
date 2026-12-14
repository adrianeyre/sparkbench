## title

Menú con dos paneles

## summary

Un interruptor de 5 vías usa un pin por cada vía. Un teclado AD pone cinco botones en un único pin analógico.

## complete

La placa nombró cada botón que pulsaste. El interruptor de 5 vías necesitó cinco pines y un cable común. El teclado AD solo necesitó un pin: cada botón crea su propio voltaje, y la placa los distingue por la lectura.

## step:add-ad

Ya hay una placa de **microcontrolador** con un LED amarillo. Añade un **Teclado AD**. Conecta su pin OUT al pin A0 de la placa, su pin **+** al pin 5V y su pin GND al cable negro. Pulsa **Ejecutar**, selecciona el teclado y pulsa **Botón 3**.

## step:add-nav

Añade un **Interruptor de navegación de 5 vías**. Conecta su pin COM al cable negro. Conecta sus pines UP, DWN, LFT, RHT y MID a los pines 2, 3, 4, 5 y 6 de la placa. Pulsa **Ejecutar**, selecciona el interruptor y usa **Empujar arriba**.

## hint:needs-ad

Arrastra un **Teclado AD** desde el cajón **Piezas** hasta el banco.

## hint:out-not-on-a0

El pin OUT del teclado debe unirse al pin A0 de la placa.

## hint:vcc-not-on-5v

El pin + del teclado debe unirse al pin 5V de la placa.

## hint:ad-gnd-not-to-minus

El pin GND del teclado debe unirse al cable negro.

## hint:button-not-seen

La placa no ha visto “Button 3”. Pulsa **Ejecutar**, luego selecciona el teclado y pulsa **Botón 3**.

## hint:needs-nav

Arrastra un **Interruptor de navegación de 5 vías** desde el cajón **Piezas** hasta el banco.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:com-not-to-minus

El pin COM del interruptor debe unirse al cable negro.

## hint:up-not-on-pin

El pin UP del interruptor debe unirse al pin 2 de la placa.

## hint:mid-not-on-pin

El pin MID del interruptor debe unirse al pin 6 de la placa.

## hint:up-not-seen

La placa no ha visto “Up”. Pulsa **Ejecutar**, luego selecciona el interruptor y usa **Empujar arriba**.

## deeper:ladder-of-voltages

Dentro del teclado AD hay una cadena de resistencias entre la alimentación y el pin OUT. Cada botón toca la cadena en un punto distinto, así que cada uno crea su propio voltaje. Un pin analógico puede distinguir cinco botones. El precio es que dos botones pulsados a la vez dan una lectura confusa.
