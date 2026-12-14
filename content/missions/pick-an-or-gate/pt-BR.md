## title

Escolha uma porta OR

## summary

Qualquer chip OR acende um LED quando você segura um dos botões.

## complete

O chip OR acende o LED quando um dos botões é segurado. Uma campainha com duas portas funciona assim. O 74HCT32, o 74LS32 e o CD4071 dão todos as mesmas respostas.

## step:add-chip

Dois **botões de pressão** e seus resistores de 10 kΩ estão prontos. Adicione um chip de **porta OR** sobre o vão do meio, junto aos botões. Qualquer chip OR serve: um 74HCT32, um 74LS32 ou um CD4071.

## step:add-led

Adicione um **resistor** de 330 Ω e um **LED** verde da saída do chip até o lado −. Pressione **Executar** e segure só o primeiro botão. O LED acende.

## hint:needs-gate

Arraste o chip da porta da gaveta **Peças** para o vão do meio da placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:led-off-when-it-should-be-on

O LED está apagado. Confira se o chip tem alimentação, se está onde a dica fantasma mostra e se o LED está no sentido certo.

## deeper:truth-table

OR é alto quando qualquer entrada é alta:

- A baixo, B baixo: baixo
- A alto, B baixo: alto
- A baixo, B alto: alto
- A alto, B alto: alto
