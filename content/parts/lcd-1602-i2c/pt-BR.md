<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Este **LCD 1602** tem uma plaquinha atrás chamada mochila I2C. A mochila transforma dois fios I2C, SDA e SCL, nos 16 fios de que a tela precisa. Assim a tela usa só quatro pinos: alimentação, terra, SDA e SCL.

A mochila responde no endereço 0x27 ou 0x3F. Tem um botão azul para o contraste e um jumper que precisa estar colocado para a luz de fundo acender.

É usado para texto quando uma placa tem poucos pinos sobrando.
