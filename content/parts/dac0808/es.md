<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **DAC0808** es un convertidor digital-analógico (DAC) de 8 bits. Lee un número de 0 a 255 en sus pines A1 a A8, donde A1 es el bit más significativo. Su pin IOUT absorbe entonces esa cantidad de 256avos de la corriente de referencia. La corriente de referencia es la que entra en VREF(+) a través de una resistencia, por ejemplo 10 kΩ desde 5 V para 0,5 mA.

Es un chip de 16 pines. VCC admite +5 V, y **VEE** necesita una alimentación negativa, como −9 V. Eso permite que IOUT trabaje a 0 V. IOUT da una corriente, no una tensión, así que normalmente alimenta la entrada − de un amplificador operacional. Una resistencia desde la salida del amplificador operacional de vuelta a esa entrada convierte la corriente en tensión: 0,5 mA a través de 5 kΩ son 2,5 V.

Una placa puede escribir un número en sus ocho pines y obtener una tensión estable. Si cambias el número rápido, crea rampas, triángulos y ondas senoidales.
