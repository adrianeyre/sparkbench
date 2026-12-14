<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **cata-vento** diz para que lado o vento está soprando. Sua cauda gira um ímã sobre oito interruptores reed, cada um com o seu próprio resistor; entre dois interruptores, os dois fecham, então ele tem 16 posições, cada uma com a sua própria resistência, de 688 Ω a 120 kΩ.

Ele tem dois fios, A e B. Coloque um resistor de 10 kΩ de um fio até 5 V e o outro fio em GND, e leia o meio num Pino analógico: cada direção dá a sua própria tensão. Compare a leitura com o valor mais próximo numa tabela das 16 direções (norte é 33 kΩ, leste 1 kΩ, sul 3,9 kΩ, oeste 120 kΩ).

Ajuste a **Direção do vento** em passos de 22,5° durante uma Execução; ela pula para a mais próxima das suas 16 direções.
