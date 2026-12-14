<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **CD4017** é um contador de décadas. Tem dez saídas, Q0 a Q9, e só uma fica em nível alto de cada vez.

Cada vez que CLK vai de nível baixo para alto, a saída em nível alto avança uma. Depois de Q9, volta para Q0. Ponha um LED em cada saída e a luz corre pela fileira. Isso é um sequencial de LEDs.

Mantenha CLK INH em nível alto para pará-lo. Nível alto em RST o leva de volta a Q0. Ligue Q5 a RST e ele conta só até 4. CO fica em nível alto nas contagens de 0 a 4, então pode dar o clock a um segundo chip.

É um chip CMOS. Funciona de 3 V a 15 V e é lento, cerca de 300 ns. Ligue as entradas que não usar ao + ou ao −.
