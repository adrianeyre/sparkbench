<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MAX98357** es un pequeño amplificador de clase D con entrada I2S. Una placa le envía el sonido como números, muestra a muestra, por tres cables: el reloj de bits (**BCLK**), el reloj izquierda-derecha (**LRC**, también llamado selección de palabra) y los datos (**DIN**). El chip convierte los números otra vez en sonido y mueve un altavoz de 4 a 8 Ω con hasta 3 W, sin más piezas y sin cableado analógico que pueda captar zumbidos.

Va en una pequeña placa con una tira de siete pines (LRC, BCLK, DIN, GAIN, SD, GND y Vin) y una regleta de tornillos de dos vías para el altavoz. Funciona de 2,5 a 5,5 V. **SD** elige lo que reproduce según su tensión: al aire, la media de los canales izquierdo y derecho; unido a Vin, el izquierdo; a través de una resistencia, el derecho; unido a GND, se apaga. **GAIN** fija el volumen: al aire son 9 dB, a GND 12 dB, a Vin 6 dB, y a través de 100 kΩ a GND o a Vin 15 dB o 3 dB.

Va bien para proyectos con ESP32 que hablan o reproducen sonido: alarmas, efectos de sonido, voz y radio por internet. BCLK y LRC no se deben intercambiar, y DIN va al pin por el que envía la placa.
