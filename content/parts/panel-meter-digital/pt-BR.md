<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **medidor digital de painel** mostra volts e ampères ao mesmo tempo: os volts na linha de cima, em vermelho, e os ampères na linha de baixo, em azul. Ele lê até 100 V e 10 A.

Ele precisa da sua própria alimentação: de 4,5 a 30 V em VCC, com GND no negativo da fonte. V+ vai até a tensão que você quer medir. Para a corrente, o negativo da carga vai em LOAD: a corrente passa por um shunt minúsculo lá dentro até GND, e o medidor lê a pequena tensão sobre ele.

Ele faz uma nova leitura cerca de três vezes por segundo.

É usado para mostrar juntas a tensão e a corrente de uma fonte de alimentação.
