## title

Escolha uma porta XOR

## summary

Qualquer chip XOR acende um LED quando os dois botões são diferentes.

## complete

XOR significa “OU exclusivo”. O LED acende quando exatamente um botão é segurado. Se os dois forem segurados, ou nenhum, ele continua apagado. O 74HCT86 e o CD4070 funcionam assim.

## step:add-chip

Dois **botões de pressão** e seus resistores de 10 kΩ estão prontos. Adicione um chip de **porta XOR** sobre o vão central, perto dos botões. Qualquer chip XOR serve: um 74HCT86 ou um CD4070.

## step:add-led

Adicione um **resistor** de 330 Ω e um **LED** verde da saída do chip ao lado −. Pressione **Executar** e segure só o primeiro botão. O LED acende.

## hint:needs-gate

Arraste o chip da porta da gaveta **Peças** para o vão central da placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:led-off-when-it-should-be-on

O LED está apagado. Confira se o chip tem energia, se ele está onde a dica fantasma mostra e se o LED está virado para o lado certo.

## deeper:checking-bits

O XOR diz quando dois bits são diferentes. Os computadores o usam para somar bits e para conferir se dois números são iguais: se todas as saídas XOR estão em nível baixo, os números são iguais.
