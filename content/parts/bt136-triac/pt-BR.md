<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **BT136** é um TRIAC. Ele é como dois SCRs costas com costas, então pode chavear corrente nos dois sentidos. Isso faz dele uma chave para corrente alternada.

Um pulso na porta (gate) o liga. Ele fica ligado até a corrente passar por zero, o que a corrente alternada faz duas vezes a cada ciclo. Aí ele desliga sozinho.

Vem num encapsulamento TO-220 com uma aba de metal. Com o lado escrito virado para você e as pernas para baixo, as pernas são terminal principal 1 (T1), terminal principal 2 (T2) e gate (G). A aba é ligada a T2.

É usado em dimmers de lâmpada e controles de velocidade de motor. Um DIAC ou um opto-TRIAC o dispara em algum ponto de cada meio ciclo. Quanto mais tarde ele dispara, mais fraca fica a lâmpada. Na Bancada, tudo isso é uma simulação. Nunca mexa na rede elétrica de verdade.
