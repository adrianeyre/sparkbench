<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **BMP280** mide la presión del aire y la temperatura. La presión del aire es el peso del aire que tienes encima: unos 1013 hPa a nivel del mar, y menos cuanto más subes. Así, una placa que conoce la presión puede calcular su altura, más o menos 1 m por cada 0,12 hPa. La presión también baja antes del mal tiempo, por eso los barómetros anuncian lluvia.

Va en una placa pequeña morada con seis pines: VCC, GND, SCL, SDA, CSB y SDO. No tiene regulador, así que funciona solo a 3,3 V: 5 V en VCC lo daña. Con CSB sin tocar habla I2C, en la dirección 0x76, o 0x77 si pones SDO en alto. Pon CSB en bajo y pasa a SPI hasta que lo apagues: SCL es el reloj, SDA la entrada de datos y SDO la salida de datos.

El chip guarda sus propios números de calibración. Una biblioteca los lee una vez y los usa para convertir cada lectura en bruto en grados y pascales.
