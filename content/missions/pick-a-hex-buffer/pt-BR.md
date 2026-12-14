## title

Escolha um buffer hex

## summary

Um buffer hex transforma a tensão de um sensor de luz em um alto ou baixo limpo.

## complete

O buffer transformou uma tensão mole do sensor de luz em um alto ou baixo firme. Com luz do dia, o LED fica aceso. O CD4050 e o 74HC4050 copiam a entrada para a saída, seis vezes.

## step:add-chip

Um sensor de luz (**LDR**) e um resistor de 10 kΩ criam uma tensão que muda com a luz. Adicione um chip **buffer hex** atravessando o vão do meio, perto do sensor. Qualquer um serve: um CD4050 ou um 74HC4050.

## step:add-led

Adicione um **resistor** de 330 Ω e um **LED** amarelo da saída do chip ao lado −. Pressione **Executar**. Está claro, então o LED acende.

## hint:needs-gate

Arraste o chip buffer hex da gaveta **Peças** para o vão do meio.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:led-off-when-it-should-be-on

O LED está apagado. Confira se o chip tem alimentação e se o LED está no sentido certo.

## deeper:buffer

Um buffer não inverte a entrada, como faz uma porta NOT. Ele a copia, mas com uma saída forte e limpa. Selecione o LDR e diminua o **Nível de luz** dele: quando a tensão cai abaixo do nível de comutação do buffer, o LED apaga de repente.
