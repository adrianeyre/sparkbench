<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **matriz de LEDs** tem 64 LEDs vermelhos num quadrado de 8 por 8. Um chip MAX7219 na placa os acende, uma fileira de cada vez, mais rápido do que o olho consegue ver.

Conversa por SPI em DIN, CLK e CS. Seu pino DOUT passa os dados ao próximo módulo, então você pode encadear quatro ou mais em linha. Módulos encadeados podem rolar uma mensagem de um para o outro.

É usada em letreiros rolantes, ícones e jogos simples.
