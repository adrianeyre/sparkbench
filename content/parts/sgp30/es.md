<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **SGP30** te dice lo fresco que está el aire. Tiene una diminuta placa caliente cuya resistencia cambia cuando la tocan los gases. De ahí estima dos números: eCO₂, un nivel equivalente de dióxido de carbono en ppm (unos 400 en el exterior, más de 1000 en una habitación cargada), y TVOC, el total de otros gases como olores y disolventes, en ppb.

Tiene cuatro pines: VIN, GND, SCL y SDA, con un regulador para 3,3 V o 5 V. Responde en la dirección I2C 0x58. La placa caliente consume unos 48 mA, mucho más que la mayoría de los sensores.

Después de que una placa lo arranca, el SGP30 lee unos fijos 400 ppm y 0 ppb durante los primeros 15 segundos mientras la placa se calienta. Después debería leerse una vez por segundo, para que pueda seguir la pista de cómo es el aire limpio.
