<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

La **OV7670** es un pequeño módulo de cámara: un sensor de imagen de 640 × 480 detrás de una lente en un soporte roscado. Una placa la configura escribiendo en sus registros por SCCB (I2C en la dirección 0x21, en SIOC y SIOD), le da un reloj en XCLK y lee cada imagen byte a byte de D0–D7, al ritmo de PCLK, HREF y VSYNC.

Su tira de 2 × 9 pines tiene 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET y PWDN. SIOC y SIOD necesitan resistencias pull-up de 4,7 kΩ a 3,3 V, que el módulo no tiene. Funciona solo con 3,3 V: 5 V la dañan. RESET está puesto a alto y PWDN a bajo en la placa.

Elige la **Imagen delante de la cámara** durante una ejecución; un programa que lee una imagen ve esa imagen.
