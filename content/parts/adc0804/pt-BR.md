<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **ADC0804** é um conversor analógico-digital (ADC) de 8 bits. Ele transforma a tensão entre VIN(+) e VIN(−) num número de 0 a 255, e coloca os oito bits de uma vez nos seus pinos DB0 a DB7. Isso é uma saída paralela: nada de barramento, só oito fios.

É um chip de 20 pinos que funciona com 5 V. Três linhas de controle conversam com a placa. Um pulso em **WR** começa uma leitura, **INTR** vai para BAIXO quando ela termina, e puxar **RD** para BAIXO coloca o número nos pinos de dados. **CS** precisa estar em BAIXO para tudo isso. VREF/2 define a faixa completa: se ficar solto, fica na metade de VCC, então 5 V vira 255. O relógio dele vem de um resistor e um capacitor em CLK R e CLK IN, e uma leitura leva cerca de 100 µs.

Ele mostra como um conversor entrega o seu resultado. Com WR ligado a INTR, e CS e RD ligados ao terra, ele funciona sozinho, e LEDs nos pinos de dados contam para cima conforme a tensão sobe. Suas saídas vão até 5 V, o que é demais para uma placa de 3,3 V.
