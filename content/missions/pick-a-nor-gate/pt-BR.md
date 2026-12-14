## title

Escolha uma porta NOR

## summary

Qualquer chip NOR mantém um LED aceso, até você segurar um dos botões.

## complete

NOR significa “não OR”. O LED só fica aceso quando nenhum botão é segurado. O 74HCT02 e o CD4001 fazem isso, mesmo com os pinos em lugares diferentes.

## step:add-chip

Dois **botões de pressão** e seus resistores de 10 kΩ estão prontos. Adicione um chip de **porta NOR** sobre o vão do meio, junto aos botões. Qualquer chip NOR serve: um 74HCT02 ou um CD4001.

## step:add-led

Adicione um **resistor** de 330 Ω e um **LED** verde da saída do chip até o lado −. Pressione **Executar**. Sem nenhum botão segurado, o LED fica aceso. Segure qualquer um dos botões e ele apaga.

## hint:needs-gate

Arraste o chip da porta da gaveta **Peças** para o vão do meio da placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:led-off-when-it-should-be-on

O LED está apagado. Confira se o chip tem alimentação, se está onde a dica fantasma mostra e se o LED está no sentido certo.

## deeper:pins

O 74HCT02 tem a saída primeiro, no pino 1. O CD4001 tem as entradas primeiro, nos pinos 1 e 2. Leia sempre a folha de dados do chip que está na sua mão. Não presuma que todas as portas têm o mesmo layout.
