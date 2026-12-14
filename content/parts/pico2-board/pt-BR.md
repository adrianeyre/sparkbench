<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo Pico 2** é a sucessora mais rápida da placa estilo Pico. Ela tem o chip RP2350, os mesmos 40 pinos na mesma ordem e a mesma lógica de 3,3 V, então um Circuito feito para a Pico funciona aqui também. Seu próprio LED fica no GP25.

A grande diferença é que a maioria dos pinos GPIO aguenta 5 V: um sinal de 5 V de um sensor pode entrar direto num pino sem estragá-lo. Os pinos analógicos GP26, GP27 e GP28 não aguentam, então mantenha 5 V longe deles. Ela ainda aciona as suas saídas com 3,3 V.

Use para projetos em MicroPython ou C que precisam de mais velocidade, ou que leem sensores de 5 V, como o eco de um sensor de distância ultrassônico.
