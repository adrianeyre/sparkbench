<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **ADXL335** es un acelerómetro de tres ejes con salidas analógicas. X, Y y Z son cada una una tensión: **1,65 V** sin tirón a lo largo de ese eje, y **0,33 V más por cada g** (hasta ±3 g). Tumbado en plano, Z siente la gravedad (1 g, así que unos 1,98 V) y X e Y leen 1,65 V.

La placa GY-61 tiene cinco pines: VCC, X, Y, Z y GND. Su regulador le permite funcionar de 3 V a 5 V. Una placa lee cada eje con `analogRead`, así que no hace falta ninguna biblioteca. Detrás de cada salida está la resistencia propia del chip, de 32 kΩ.

Va bien para medidores de inclinación, detectores de sacudidas y mandos de juego sencillos. En un robot en la Arena siente la gravedad cuando el robot se inclina.
