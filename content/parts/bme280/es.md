<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **BME280** es una pequeña estación meteorológica en un solo chip. Mide la temperatura, la humedad (cuánto vapor de agua tiene el aire, en porcentaje) y la presión del aire, que además da tu altura sobre el nivel del mar.

Se parece al BMP280 y tiene los mismos seis pines: VCC, GND, SCL, SDA, CSB y SDO. Funciona solo a 3,3 V. Habla I2C en 0x76 (0x77 con SDO en alto), o SPI cuando CSB se pone en bajo. Su ID de chip es distinto del del BMP280, así que una biblioteca de BMP280 no arranca un BME280, y al revés.

Igual que el BMP280, mide cuando se lo pides (modo forzado) o solo cada cierto tiempo (modo normal), y una biblioteca convierte sus números en bruto en unidades reales con los números de calibración guardados en el chip.
