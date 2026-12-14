## title

Escolha um sensor de força

## summary

A resistência de um sensor de força cai quando você o pressiona. Monte um divisor que mostre com que força ele é pressionado.

## complete

Seu medidor de pressão funciona. Sem toque, o sensor tem algumas centenas de quiloohms e a tensão do meio fica perto de 0 V. Pressionado com 20 N, cai para cerca de 500 Ω, então toma quase nenhuma tensão e o meio salta para quase 5 V. Uma almofada pequena e uma grande funcionam assim.

## step:add-pad

Adicione um **sensor de força** acima do resistor de 10 kΩ. Serve tanto o **Sensor de força (FSR)** quanto o **Sensor de força grande**. Uma perna vai junto ao fio vermelho e a outra junto ao resistor. Pressione **Executar**. Ninguém o pressiona, então o meio fica abaixo de 0,5 V.

## step:press-it

Selecione o sensor de força e aumente a **Força** para 20 N, como se você estivesse em pé nele. A tensão do meio salta acima de 4 V.

## tip:press-it

Selecione o sensor de força e depois deslize a **Força** para cima enquanto o circuito roda.

## hint:needs-pad

Arraste um **sensor de força** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:pad-not-to-plus

Uma perna do sensor de força precisa estar na mesma coluna que o fio vermelho.

## hint:pad-not-at-mid

A outra perna precisa estar na mesma coluna que o resistor de 10 kΩ.

## hint:rest-voltage

A tensão do meio está alta demais sem ninguém na almofada. Confira as duas pernas do sensor de força.

## hint:pressed-voltage

A tensão do meio ainda não está alta o bastante.

## hint:not-pressed

A tensão do meio ainda está baixa. Selecione o sensor de força e aumente a **Força** para 20 N.

## deeper:not-a-scale

Um sensor de força diz com que força, mas não quanto, em gramas. A resistência dele muda numa curva, não numa reta, e deriva com o tempo. Ele serve para “tem alguém aí?” e “mais forte ou mais fraco?”. Para pesar, use uma célula de carga.
