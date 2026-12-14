<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **74HC161** é um contador binário de 4 bits. Q0 a Q3 dão a contagem, de 0 a 15.

Ele conta quando CP vai de nível baixo para alto, mas só enquanto CEP e CET estão os dois em nível alto. Os quatro bits mudam no mesmo instante.

Nível baixo em MR̄ o zera na hora. Nível baixo em PĒ carrega o número de D0 a D3 no próximo clock. TC vai a nível alto em 15, pronto para dar o clock ao próximo chip.

Funciona de 2 V a 6 V. Ligue as entradas que não usar ao + ou ao −.
