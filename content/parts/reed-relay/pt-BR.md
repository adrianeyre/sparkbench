<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **relé reed** é uma chave reed dentro de uma pequena bobina, num encapsulamento de chip de 8 pinos.

Ponha 5 V sobre a bobina, de COIL+ (pino 1) até COIL− (pino 8), e o campo magnético dela junta as lâminas, fechando a chave entre os pinos 4 e 5. Os dois lados ficam separados, então ele pode chavear um circuito independente.

A bobina dele precisa de só cerca de 10 mA e tem um diodo dentro, então um pino de microcontrolador pode acioná-lo direto. Seus contatos aguentam até 0,5 A.
