## title

Um cronômetro de quatro dígitos

## summary

Conte minutos e segundos em um display de quatro dígitos, com dois-pontos no meio. Ele tem só dois fios de sinal.

## complete

O cronômetro conta. Os dois fios parecem I2C, mas não são: o chip TM1637 tem seu próprio sinal simples, então quaisquer dois pinos da placa servem.

## step:add-display

A placa tem um Programa em **C** que conta os segundos desde que começou. Selecione a placa para lê-lo.

Adicione o **display de 4 dígitos TM1637**. Ligue **GND** ao **GND**, **VCC** ao **5V**, **CLK** ao **D2** e **DIO** ao **D3**.

## step:run-it

Pressione **Executar**. Os dígitos contam para cima, com dois-pontos entre os minutos e os segundos.

## tip:run-it

Pressione **Executar** e observe os dígitos.

## hint:needs-display

Arraste um **display de 4 dígitos TM1637** da gaveta **Peças**.

## hint:display-not-wired

O display precisa de quatro fios: **GND** ao **GND**, **VCC** ao **5V**, **CLK** ao **D2** e **DIO** ao **D3**.

## hint:display-dark

O display está apagado. Confira se **CLK** e **DIO** não estão trocados e depois pressione **Executar**.

## deeper:segments

Cada dígito tem sete segmentos, mais um ponto. O chip mantém todos os segmentos acesos para você, um dígito de cada vez, bem rápido. A placa só manda um número de vez em quando. Os dois-pontos são só mais um segmento, ligado por um bit do número.
