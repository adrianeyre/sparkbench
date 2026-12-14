## title

Medidor de quatro barras com comparador

## summary

Um comparador quádruplo acende mais LEDs conforme um botão sobe. Dois chips podem fazer esse trabalho.

## complete

Seu medidor funciona. Cada comparador faz uma pergunta: o botão está acima do meu degrau? Quando está, a saída puxa para baixo e o LED acende. Um LM339 ou um LM2901 faria esse trabalho.

## step:add-comparator

Um botão e uma escada de cinco resistores de 10 kΩ já estão prontos. Coloque um **comparador quádruplo**. Um **LM339** é um bom começo. Um **LM2901** também serve. O pino 3 vai para o fio vermelho e o pino 12 para o fio preto. As quatro entradas − (pinos 4, 6, 8 e 10) vão todas junto à perna do meio do botão. As quatro entradas + vão para os quatro degraus da escada.

## step:add-leds

Coloque quatro **LEDs**, um de cada resistor de 1 kΩ até a saída do seu comparador. Cada perna longa fica virada para o seu resistor. Aperte **Executar**. O botão está em 4,5 V, então os dois primeiros LEDs acendem. Selecione o botão e suba a **Posição do botão** para acender mais.

## hint:needs-comparator

Arraste um comparador quádruplo da gaveta **Peças**. Um LM339 é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Tire o Fio que liga os dois.

## hint:no-power

O pino 3 deve dividir a coluna com o fio vermelho. O pino 12 deve dividir a coluna com o fio preto.

## hint:input-not-on-knob

O pino 4, a entrada − do primeiro comparador, deve dividir a coluna com a perna do meio do botão.

## hint:step-wrong

O pino 5 deveria ficar no primeiro degrau da escada, cerca de 1,8 V. Confira se o chip está nas colunas certas.

## hint:needs-four-leds

Coloque quatro LEDs, um para cada saída do comparador.

## hint:first-not-low

A primeira saída deveria puxar para baixo. Confira se a perna curta do LED está na saída e se o botão está em 4,5 V.

## hint:second-not-low

A segunda saída deveria puxar para baixo. Confira se a perna curta do LED está na saída e se o botão está em 4,5 V.

## hint:third-not-off

A terceira saída deveria estar apagada, pois o degrau dela está em 5,4 V, acima do botão. Confira se a **Posição do botão** está no meio.

## deeper:pull-low

A saída de um comparador só puxa para baixo. O LED fica pendurado do fio vermelho até a saída, então o LED acende quando a saída puxa para baixo. Isso acontece quando o botão (−) está acima do degrau (+). A escada dá degraus em 1,8, 3,6, 5,4 e 7,2 V. Em 4,5 V, dois degraus foram passados.
