## title

Detecte luz IR com um fototransistor

## summary

Um fototransistor IR deixa a corrente passar quando a luz infravermelha o atinge. Use um para acender um LED quando o IR escurecer.

## complete

Seu detector de IR funciona. A luz infravermelha no fototransistor deixa a corrente passar da perna C para a perna E, então C fica baixo. Corte o infravermelho e ele para de conduzir. C sobe, e o transistor NPN liga o LED.

## step:add-photo

Coloque um **fototransistor IR**. A perna C dele vai para a coluna onde os dois resistores de 10 kΩ se encontram. A perna E vai perto do fio preto. Pressione **Executar**. A luz IR está forte, então o LED continua apagado.

## step:cut-the-ir

Selecione o fototransistor e deslize a **Luz IR** para baixo até 0,01 mW/cm². O LED acende.

## tip:cut-the-ir

Selecione o fototransistor e depois deslize a **Luz IR** para baixo enquanto o Circuito executa.

## hint:needs-photo

Arraste um **fototransistor IR** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:photo-not-in-loop

Nenhuma corrente passa pelo fototransistor. A perna C dele precisa ficar na mesma coluna que os dois resistores de 10 kΩ, e a perna E na do fio preto.

## hint:e-not-to-minus

A perna E do fototransistor precisa ficar na mesma coluna que o fio preto.

## hint:led-dark

O LED está aceso, mas a luz IR está forte. Verifique as pernas do fototransistor.

## hint:led-lit-early

O LED está aceso, mas a luz IR está forte. Verifique as pernas do fototransistor.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:ir-still-bright

O LED continua apagado. Selecione o fototransistor e deslize a **Luz IR** para baixo até 0,01 mW/cm².

## deeper:invisible-light

Seus olhos não enxergam luz infravermelha, mas um fototransistor enxerga. A luz na região da base dele cria uma corrente, que é amplificada como a corrente na base de um transistor. É usado em controles remotos, sensores de linha e alarmes de feixe interrompido.
