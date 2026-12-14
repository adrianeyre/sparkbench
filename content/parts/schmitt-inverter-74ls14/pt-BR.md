<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O chip do **inversor Schmitt (74LS14)** tem seis inversores com entradas Schmitt trigger. Cada um comuta numa tensão mais alta ao subir do que ao descer, então ignora pequenas oscilações do sinal.

É um chip de 14 pinos com um entalhe marcando o pino 1, o pino 14 em +5 V e o pino 7 no terra. Pertence à família TTL LS, ou low-power Schottky, e precisa de 5 V.

Com um resistor e um capacitor, faz um oscilador simples, um circuito que liga e desliga sozinho. Também é usado para debounce, limpando o sinal tremido de um botão.
