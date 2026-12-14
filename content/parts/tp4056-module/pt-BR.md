<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo TP4056** carrega uma célula de Li-ion a partir de 5 V. Ligue 5 V a IN+ e IN−, e a célula a B+ e B−.

Primeiro ele carrega com uma corrente fixa, definida pelo resistor de programação. Quando a célula chega a 4,2 V, ele mantém 4,2 V e a corrente cai devagar. Quando a corrente fica pequena, ele para. A luz vermelha quer dizer carregando e a luz azul quer dizer cheia.

OUT+ e OUT− são ligados à célula, então um projeto pode funcionar com ela. Se a célula ficar muito baixa, o módulo corta OUT− para protegê-la. Durante uma Execução a célula carrega, então sua tensão sobe.
