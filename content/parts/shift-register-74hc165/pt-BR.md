<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **74HC165** é um registrador de deslocamento que lê oito entradas por três pinos da placa. Puxar SH/LD̄ para baixo copia os níveis de A a H para dentro do chip no mesmo instante. Com SH/LD̄ em alto de novo, cada borda de subida em CLK move cada bit uma posição em direção a QH, então a placa os lê um após o outro num único pino.

É um chip de 16 pinos alimentado de 2 a 6 V. CLK INH precisa estar em nível baixo para o clock funcionar; Q̄H dá o mesmo bit invertido. SER preenche o registrador pela outra ponta: ligue-o a QH de um segundo 74HC165 e a placa lê dezesseis entradas de uma vez.

Cada entrada precisa de um nível definido, então os botões vão com um resistor pull-up ou pull-down. Serve para painéis de botões, ajustes de chaves DIP e teclados. Em C, `shiftIn` lê um byte; em MicroPython você dá o clock com `machine.Pin`.
