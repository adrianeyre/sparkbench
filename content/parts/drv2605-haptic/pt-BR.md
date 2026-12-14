<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **DRV2605** é um chip que faz um pequeno motor de vibração vibrar de jeitos diferentes. Ele tem 123 efeitos embutidos, como cliques, zumbidos e pulsos lentos.

Ele conversa por I2C no endereço 0x5A. Ligue SDA e SCL aos pinos I2C da placa, com pull-ups.

Escolha os efeitos pelo número, carregue-os na sequência dele e envie GO. O motor em M+ e M− os toca.

Use a biblioteca Adafruit_DRV2605 em C, ou adafruit_drv2605 em Python.
