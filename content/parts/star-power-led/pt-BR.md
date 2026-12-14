<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **LED de potência** é um LED muito forte. Ele fica numa estrela redonda de alumínio que leva o calor dele embora.

Escolha 1 W ou 3 W em Propriedades. Um LED de 1 W funciona com 350 mA, e um de 3 W com cerca de 700 mA. Isso é muito mais do que um pino da placa consegue dar.

Sempre limite a corrente dele. Com 9 V, um resistor de 18 Ω e 5 W dá cerca de 350 mA para o de 1 W. Chaveie-o com um transistor ou um MOSFET.

Sem nada para limitar a corrente, ele queima na hora.
