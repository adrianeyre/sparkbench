<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **CD4026** é um contador de décadas que aciona sozinho um display de 7 segmentos. Ligue suas saídas a até g a um display de cátodo comum.

Cada vez que CLK vai de nível baixo para alto, ele conta mais um e mostra o novo dígito. Depois do 9, mostra 0 de novo.

DEI precisa estar em nível alto para acender o display. CO vai a nível alto quando ele passa de 9 para 0, então pode dar o clock ao chip do próximo dígito. RST em nível alto o leva a 0.

É um chip CMOS que funciona de 3 V a 15 V. Suas saídas são fracas, então um display ligado nele fica fraco, mas não precisa de resistores.
