<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **AMG8833** (Grid-EYE) es una cámara térmica de 64 píxeles: una cuadrícula de 8 × 8 termómetros infrarrojos detrás de una lente diminuta. Ve el calor de personas, mascotas, tazas y radiadores de 0 a 80 °C, diez imágenes por segundo, incluso a oscuras.

Va en una placa con VIN, GND, SCL y SDA, además de INT (una alarma cuando un píxel pasa de un nivel fijado) y AD0. Con AD0 en alto (como lo deja la placa) responde en la dirección I2C 0x69; une AD0 a tierra para 0x68. Cada píxel se lee en cuartos de grado; el termistor propio del chip da la temperatura de la placa.

Va bien para imágenes de calor en una pantalla pequeña, contadores de personas y para encontrar cosas calientes.
