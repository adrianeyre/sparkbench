<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **74HC595** é um registrador de deslocamento que transforma três pinos da placa em oito saídas. A placa envia um byte um bit por vez: põe SER em alto ou baixo e depois dá um pulso em SRCLK, e cada pulso move cada bit uma posição adiante. Quando os oito estão dentro, um pulso em RCLK os copia para as saídas QA a QH no mesmo instante, então os LEDs nunca piscam enquanto o próximo byte entra.

É um chip de 16 pinos. VCC e GND o alimentam de 2 a 6 V. OĒ precisa estar em nível baixo para as saídas funcionarem, e SRCLR̄ precisa estar em alto, ou o registrador fica vazio. QH' é o bit que cai da ponta: ligue-o a SER de um segundo 74HC595, dê clock nos dois juntos, e três pinos controlam dezesseis saídas, ou mais com mais chips.

Cada saída pode acionar um LED por um resistor. Serve para fileiras de LEDs, dígitos de 7 segmentos, barras de LEDs e placas de relés. Em C, `shiftOut` envia um byte; em MicroPython, o driver `sr_74hc595_bitbang` faz isso.
