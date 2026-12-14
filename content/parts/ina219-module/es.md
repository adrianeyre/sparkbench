<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **INA219** mide corriente y tensión y envía ambas a una placa por I2C. La corriente entra por **VIN+**, pasa por una resistencia shunt de 0,1 Ω y sale por **VIN−**. El chip mide la diminuta tensión en la shunt y calcula la corriente a partir de ella.

También mide la tensión en VIN−, así que puede calcular también la potencia. Lee hasta 3,2 A y 26 V. Puentes de soldadura fijan su dirección en 0x40, 0x41, 0x44 o 0x45.

Se usa para ver lo que consume un motor, una tira de LED o un panel solar, y en monitores de batería.
