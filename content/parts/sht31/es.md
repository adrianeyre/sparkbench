<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **SHT31** mide la temperatura y la humedad, y es uno de los sensores baratos más precisos: unos ±0,3 °C y ±2 % de humedad. Envía cada lectura con una suma de comprobación, así que una placa puede saber si el mensaje se estropeó por el camino.

Va en una placa pequeña azul con VIN, GND, SCL, SDA, AD y AL. Un regulador le permite funcionar a 3,3 V o a 5 V. Habla I2C en 0x44, o en 0x45 si pones AD en alto, así que dos pueden compartir un bus. AL es una salida de alerta para la que la placa puede fijar límites.

Dentro hay un pequeño calentador. Enciéndelo y la lectura sube unos grados: está para secar el sensor después de haber estado en aire muy húmedo.
