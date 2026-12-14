## title

Medidor de quatro degraus com amp. op.

## summary

Um amp. op. quádruplo compara um botão com quatro degraus de uma escada de resistores e acende mais LEDs conforme o botão sobe.

## complete

Seu medidor funciona. Cada amp. op. faz uma pergunta: o botão está acima do meu degrau? O botão está em 4,5 V, acima dos dois primeiros degraus, então dois LEDs acendem. Gire o botão para cima e mais LEDs se juntam. Um LM324 ou um TL074 poderia fazer este trabalho.

## step:add-op-amp

Um botão e uma escada de cinco resistores de 10 kΩ estão prontos. Adicione um **amp. op. quádruplo**. Um **LM324** é um bom começo. Um **TL074** também serve. O pino 4 vai ao fio vermelho e o pino 11 ao fio preto. As quatro entradas + (pinos 3, 5, 10 e 12) vão todas junto à perna do meio do botão. As quatro entradas − vão aos quatro degraus da escada.

## step:add-leds

Adicione quatro **LEDs**, um de cada resistor de 1 kΩ até o fio preto. Cada perna longa fica virada para o seu resistor. Pressione **Executar**. O botão está em 4,5 V, então os dois primeiros LEDs acendem. Selecione o botão e deslize a **Posição do botão** para cima para acender mais.

## hint:needs-op-amp

Arraste um amp. op. quádruplo da gaveta **Peças**. Um LM324 é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:no-power

O pino 4 deve dividir a coluna com o fio vermelho. O pino 11 deve dividir a coluna com o fio preto.

## hint:input-not-on-knob

O pino 3, a entrada + do primeiro amp. op., deve dividir a coluna com a perna do meio do botão.

## hint:step-wrong

O pino 2 deve ficar no primeiro degrau da escada, cerca de 1,8 V. Confira se o amp. op. está nas colunas certas.

## hint:needs-four-leds

Adicione quatro LEDs, um para cada saída dos amp. op.

## hint:first-step-low

A primeira saída deveria estar alta. Confira se o botão está em 4,5 V, acima do primeiro degrau.

## hint:second-step-low

A segunda saída deveria estar alta. Confira se o botão está em 4,5 V, acima do segundo degrau.

## hint:third-step-high

A terceira saída deveria estar baixa. O degrau dela está em 5,4 V, acima do botão. Confira se a **Posição do botão** está no meio.

## deeper:four-in-one

Um amp. op. quádruplo são quatro amp. op. em um chip, que dividem as mesmas duas pernas de alimentação. Aqui nenhum deles tem realimentação, então cada um é um comparador. As saídas ficam altas quando o botão está acima do degrau deles. A escada divide 9 V em degraus de 1,8 V, então os degraus ficam em 1,8, 3,6, 5,4 e 7,2 V.
