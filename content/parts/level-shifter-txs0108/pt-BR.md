<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **conversor de nível TXS0108** une duas tensões lógicas em oito linhas ao mesmo tempo, nos dois sentidos, sem pino de direção. O lado A funciona com a tensão menor, de 1,2 a 3,6 V em VA; o lado B com a maior, de 1,65 a 5,5 V em VB. Um nível alto em A1 sai como nível alto na tensão de VB em B1, e um nível alto de 5 V em B1 sai em A1 com no máximo VA.

Fica numa pequena placa com duas fileiras: VA, A1 a A8 e OE numa, VB, B1 a B8 e GND na outra. OE precisa estar em nível alto (ligue-o a VA) para os canais funcionarem; em nível baixo, os dois lados ficam flutuando. VA deve ser sempre a alimentação menor.

Cada canal passa os sinais por uma chave com pull-ups fracos, então serve para entradas lógicas, como a saída de um sensor de 5 V para uma placa de 3,3 V, mas não para LEDs ou outras cargas que precisam de corrente.
