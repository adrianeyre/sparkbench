<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **contador binário 74HCT393** tem dois contadores separados de 4 bits. Cada um conta pulsos na entrada de clock em binário, de 0 até 15, e depois recomeça em 0.

É um chip de 14 pinos com um entalhe na ponta do pino 1. Cada contador tem uma entrada de clock, um pino de reset que o volta a 0 quando levado a nível alto e quatro saídas. A contagem sobe quando o clock cai de alto para baixo. Chips HCT funcionam com 5 V e aceitam níveis de sinal TTL.

Cada saída funciona na metade da velocidade da anterior, então é útil para dividir um clock.
