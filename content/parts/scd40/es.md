<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **SCD40** es un diminuto sensor de CO₂ que mide dióxido de carbono real con sonido: un pulso de luz calienta el CO₂ de su cámara y un micrófono diminuto lo oye (medición fotoacústica). También mide temperatura y humedad, y lee de 400 a 2000 ppm.

Va en una pequeña placa con VIN, GND, SCL y SDA y habla I2C en la dirección 0x62, con un byte de suma de comprobación después de cada palabra. Inicia la medición periódica y dará una lectura nueva cada 5 segundos; pregunta si hay datos listos antes de leerlos.

Va bien para pequeños medidores de CO₂ para dormitorios y aulas.
