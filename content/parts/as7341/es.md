<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **AS7341** es un sensor de color espectral. En lugar de solo rojo, verde y azul, divide la luz en ocho bandas de color estrechas, del violeta (415 nm) al rojo intenso (680 nm), y también mide la luz clara y el infrarrojo cercano: once canales en total. Lee el color que tiene delante.

La placa tiene siete pines: VIN, 3Vo, GND, SCL, SDA, INT y GPIO. Su regulador le permite funcionar a 3,3 V o 5 V, y responde en la dirección I2C 0x39. El chip tiene seis convertidores, así que una placa lee primero F1 a F4 y luego F5 a F8, cambiándolos dentro del chip.

Va bien para comparar colores, revisar lámparas para plantas y hacer espectrómetros sencillos.
