## title

Lee un medidor de luz

## summary

Un medidor de luz BH1750 le dice a una placa lo brillante que es la luz, en lux, con dos cables. Haz una luz de noche con él.

## complete

Tu medidor de luz funciona. El BH1750 mide la luz y envía un número a la placa por I2C, usando los pines SDA y SCL. La placa imprime los lux. Cuando la luz baja de 50 lx, el Programa de la placa enciende el LED, como una luz de noche.

## step:add-meter

Añade un medidor de luz **BH1750**. Su pin VCC va al pin **5V** de la placa y su pin GND junto al cable negro. Su SDA va a **A4** de la placa y su SCL a **A5**. La placa ya está ejecutando su Programa.

## step:read-light

Pulsa **Ejecutar**. La placa imprime el nivel de luz. Luego selecciona el medidor y baja el **Nivel de luz** a 20 lx. El LED se enciende.

## tip:read-light

Pulsa **Ejecutar**, luego selecciona el medidor y desliza el **Nivel de luz** hacia abajo.

## hint:needs-meter

Arrastra un **BH1750** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:vcc-not-to-5v

El VCC del medidor debe compartir columna con el pin **5V** de la placa.

## hint:gnd-not-to-minus

El GND del medidor debe compartir columna con el cable negro.

## hint:sda-not-on-a4

El SDA del medidor debe compartir columna con el pin **A4** de la placa.

## hint:scl-not-on-a5

El SCL del medidor debe compartir columna con el pin **A5** de la placa.

## hint:no-reading

La placa no ha impreso ninguna lectura de luz. Pulsa **Ejecutar** y comprueba los cuatro cables del medidor.

## hint:led-lit

La corriente del LED todavía no es la correcta.

## hint:light-still-bright

El LED está apagado. Selecciona el medidor y baja el **Nivel de luz** por debajo de 50 lx mientras el Circuito está en marcha.

## deeper:lux-scale

El lux mide cuánta luz cae sobre una superficie. Una habitación oscura tiene unos 1 lx, un salón unos 100 lx, una oficina unos 500 lx y el sol brillante más de 50 000 lx. Una LDR solo da una resistencia que cambia, pero el BH1750 da un número en unidades reales, calculado dentro del chip.
