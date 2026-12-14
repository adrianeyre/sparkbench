## title

Acenda uma barra gráfica

## summary

Uma barra gráfica de LEDs são dez LEDs em uma só caixa. Acenda alguns para fazer um medidor de nível.

## complete

Quatro dos dez segmentos brilham como um medidor em 40%. Cada segmento é um LED próprio com seu próprio resistor. Um microcontrolador ou uma cadeia de comparadores pode acender mais ou menos segmentos conforme um sinal sobe.

## step:add-bar

Coloque a **barra gráfica de LEDs** atravessando o meio da placa. Ligue as dez pernas do lado **−** (pinos 11 a 20) ao fio preto. Esses são os catodos. Nada acende ainda.

## step:light-two

Coloque dois **resistores** do fio vermelho até as pernas dos segmentos **1** e **2** (pinos 1 e 2). Pressione **Executar**. Dois segmentos acendem.

## step:light-four

Coloque mais dois **resistores** para os segmentos **3** e **4**. Pressione **Executar**. Quatro segmentos acendem, como um medidor em 40%.

## hint:needs-bar

Arraste a barra gráfica de LEDs da gaveta **Peças** para a placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:cathode-not-to-minus

Ligue as pernas dos catodos do lado − (pinos 11 a 20) ao fio preto.

## hint:needs-resistors

Você precisa de dois resistores. Arraste-os da gaveta **Peças**.

## hint:one-not-joined

Um resistor precisa ficar na mesma coluna que a perna do segmento 1.

## hint:two-not-joined

Um resistor precisa ficar na mesma coluna que a perna do segmento 2.

## hint:segment-current

Os segmentos ainda não recebem uma corrente segura.

## hint:dark

Nenhuma corrente flui. Cada resistor liga + a uma perna de segmento?

## hint:needs-four

Você precisa de quatro resistores no total.

## hint:three-not-joined

Um resistor precisa ficar na mesma coluna que a perna do segmento 3.

## hint:four-not-joined

Um resistor precisa ficar na mesma coluna que a perna do segmento 4.

## hint:more-current

Os segmentos novos não recebem uma corrente segura.

## hint:more-dark

Um segmento novo está apagado. Cada resistor liga + à sua perna?

## deeper:ten-leds

O segmento n tem o anodo no pino n e o catodo no pino 21 − n, então os pinos formam um anel. Cada segmento é um LED separado, por isso cada um precisa do seu próprio resistor. 5 V menos cerca de 2 V sobra 3 V, e 3 V ÷ 220 Ω dá cerca de 14 mA por segmento.
