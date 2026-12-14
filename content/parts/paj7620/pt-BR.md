<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **PAJ7620** é um sensor de gestos. Um LED infravermelho ilumina a sua mão e uma câmera minúscula com o seu próprio processador a observa, a uns 5 a 15 cm de distância. Ele reconhece nove gestos: para cima, para baixo, para a esquerda, para a direita, para perto, para longe, um círculo no sentido horário, um círculo no sentido anti-horário e um aceno.

A placa tem cinco pinos: VCC, GND, SCL, SDA e INT. Seu regulador permite que funcione com 3,3 V ou 5 V. Ele responde no endereço I2C 0x73, e INT vai para BAIXO cada vez que ele vê um gesto, para que a placa possa perguntar qual foi.

Serve para interruptores sem toque, lâmpadas e tocadores de música que você controla com um aceno da mão.
