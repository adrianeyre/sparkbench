<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **APDS-9960** são três sensores num só encapsulamento pequeno. Ele diz o quão perto algo está (um número de proximidade de 0, longe, a 255, bem perto), lê a luz vermelha, verde, azul e clara, e percebe uma mão passando para cima, para baixo, para a esquerda ou para a direita. Ele conversa com uma placa por I2C no endereço 0x39.

Fica numa pequena placa roxa com um encapsulamento escuro e retangular que tem duas janelas: uma para um LED infravermelho e outra para os sensores. O pino INT vai a nível baixo quando algo acontece, como um gesto ou uma mão se aproximando. Funciona só com 3,3 V: 5 V em VCC o danifica.

Serve para interruptores sem toque, lâmpadas que você acende acenando e celulares que apagam a tela quando encostados no ouvido.
