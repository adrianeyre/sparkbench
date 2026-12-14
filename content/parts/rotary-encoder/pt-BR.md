<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **encoder rotativo** é um botão que gira sem parar, sem batente final. Faz um clique ao girar. Cada clique é um **detent** (um ponto de trava).

Por dentro há dois contatos de chave. Ao girar um clique, os pinos CLK e DT vão a BAIXO e voltam a ALTO, um logo antes do outro. Qual deles muda primeiro diz ao Programa para que lado você girou. Isso se chama sinal de **quadratura**. A placa tem pull-ups de 10 kΩ em CLK e DT, então ligue também + e GND.

Aperte o botão para baixo e o pino SW é ligado a GND. SW não tem pull-up, então use INPUT_PULLUP.

Na Bancada, arraste o botão ou role sobre ele durante uma Execução para girá-lo um clique de cada vez. A biblioteca Encoder conta quatro passos para cada clique.
