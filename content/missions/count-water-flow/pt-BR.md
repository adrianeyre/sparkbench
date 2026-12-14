## title

Contar o fluxo de água

## summary

A rodinha de um sensor de fluxo de água faz um pulso a cada volta. Uma placa conta os pulsos para achar o fluxo.

## complete

Seu medidor de fluxo funciona. A água gira uma roda no YF-S201, e um sensor dentro faz um pulso a cada volta. A placa conta os pulsos com uma interrupção no pino 2. São 7,5 pulsos por segundo para cada litro por minuto, então a placa divide para imprimir o fluxo.

## step:add-led

O **sensor de fluxo de água (YF-S201)** já está na Bancada, ligado à placa: OUT em **D2**. Adicione um **LED** vermelho e um resistor de 220 Ω para mostrar a água correndo. O resistor vai do pino **D13** da placa até a perna longa do LED. A perna curta vai perto do fio preto.

## step:turn-on-the-tap

Pressione **Executar** e abra o **Monitor Serial**. Selecione o sensor e aumente o **Fluxo de água** para 6 L/min. A placa imprime o fluxo e o LED acende enquanto a água corre.

## tip:turn-on-the-tap

Pressione **Executar**, depois selecione o sensor e aumente o **Fluxo de água**.

## hint:needs-led

Arraste um **LED** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:out-not-on-d2

O fio OUT do sensor precisa chegar ao pino **D2** da placa. Ele já está ligado: não o mova.

## hint:led-not-on-d13

O resistor e o LED devem formar uma cadeia do pino **D13** da placa até o fio preto. A perna longa do LED fica virada para o resistor.

## hint:no-flow

A placa ainda não contou 6 L/min. Pressione **Executar** e espere alguns segundos.

## hint:led-lit

A corrente dos LEDs ainda não está certa.

## hint:tap-closed

O LED está apagado. Selecione o sensor e aumente o **Fluxo de água** enquanto o Circuito funciona.

## deeper:hall-wheel

Um ímã fica na roda dentro do sensor. Um chip de efeito Hall sente o ímã passar uma vez a cada volta e faz um pulso. Contar pulsos é trabalho para uma interrupção: a placa para por um instante o que está fazendo para somar um.
