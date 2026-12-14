## title

Escolha uma porta NAND

## summary

Qualquer chip NAND mantém um LED aceso, até você segurar os dois botões.

## complete

NAND significa “não AND”. É o oposto de AND: o LED fica aceso a menos que os dois botões estejam seguros. O 74HCT00, o 74LS00 e o CD4011 funcionam todos do mesmo jeito.

## step:add-chip

Dois **botões de pressão** e seus resistores de 10 kΩ estão prontos. Adicione um chip de **porta NAND** sobre o vão central, junto dos botões. Qualquer chip NAND serve: um 74HCT00, um 74LS00 ou um CD4011.

## step:add-led

Adicione um **resistor** de 330 Ω e um **LED** verde da saída do chip até o lado −. Pressione **Executar**. Sem segurar nenhum botão, o LED fica aceso. Segure os dois botões e ele apaga.

## hint:needs-gate

Arraste o chip de porta da gaveta **Peças** até o vão central da placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:led-off-when-it-should-be-on

O LED está apagado. Confira se o chip tem alimentação, se está onde a dica fantasma mostra e se o LED está no sentido certo.

## deeper:universal

Uma porta NAND pode construir todas as outras portas. Junte as duas entradas de uma e você tem uma porta NOT. Coloque uma NOT depois de uma NAND e você tem uma AND. É por isso que os fabricantes de chips a adoram.
