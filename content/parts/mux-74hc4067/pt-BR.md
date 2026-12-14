<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **74HC4067** é um multiplexador analógico de dezesseis canais, aqui numa pequena placa. Quatro linhas de endereço, S0 a S3, escolhem um dos canais C0 a C15 e o ligam a SIG, nos dois sentidos. Um único pino analógico pode então ler dezesseis botões, controles deslizantes ou sensores, um de cada vez.

A placa tem os dezesseis pinos de canal numa borda e SIG, S3, S2, S1, S0, EN, VCC e GND na outra. Funciona de 2 a 6 V. EN precisa estar em nível baixo para qualquer canal ficar ligado. Cada chave tem cerca de 70 Ω quando ligada a 5 V.

Para ler o canal 5, ponha S0 em alto, S1 em baixo, S2 em alto e S3 em baixo (5 em binário), e depois leia SIG.
