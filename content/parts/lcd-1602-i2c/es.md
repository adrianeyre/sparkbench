<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Este **LCD 1602** tiene una pequeña placa en la parte de atrás llamada mochila I2C. La mochila convierte dos cables I2C, SDA y SCL, en los 16 cables que necesita la pantalla. Así la pantalla usa solo cuatro pines: alimentación, tierra, SDA y SCL.

La mochila responde en la dirección 0x27 o 0x3F. Tiene una perilla azul para el contraste y un puente que debe estar puesto para que se encienda la retroiluminación.

Se usa para texto cuando una placa tiene pocos pines libres.
