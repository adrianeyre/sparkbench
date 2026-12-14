## title

Escolha um buzzer passivo

## summary

Um buzzer passivo não tem melodia própria. Um temporizador 555 dá um sinal a ele, e ele toca nessa altura.

## complete

Seu buzzer toca uma nota. O 555 liga e desliga a saída centenas de vezes por segundo. Um buzzer passivo segue esse sinal, então a nota é a que o temporizador define. Um buzzer magnético e um mini buzzer piezo funcionam do mesmo jeito, com um som e uma corrente diferentes.

## step:add-capacitor

O temporizador 555 e seus dois resistores estão prontos. Adicione um **capacitor cerâmico** dos pinos 2 e 6 do temporizador ao trilho −. Os 100 nF dele são perfeitos.

## step:add-buzzer

Adicione um **buzzer passivo** da saída do temporizador (pino 3) ao trilho −. Um **buzzer magnético** ou um **mini buzzer piezo** também serve. Pressione **Executar**.

## hint:needs-capacitor

Arraste um **capacitor cerâmico** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:capacitor-not-on-timer

Uma perna do capacitor precisa dividir uma coluna com o Fio dos pinos 2 e 6. A outra perna vai ao trilho −.

## hint:needs-buzzer

Arraste um **buzzer passivo** da gaveta **Peças**.

## hint:buzzer-not-on-output

A perna + do buzzer precisa dividir uma coluna com o pino 3 do temporizador.

## hint:buzzer-not-to-minus

A perna − do buzzer precisa ir ao trilho −.

## hint:keep-running

Deixe o circuito rodando mais um pouco.

## hint:no-sound

O buzzer nunca recebe uma tensão alta. Confira o capacitor e se o buzzer está no pino 3.

## hint:stuck-on

A tensão do buzzer nunca cai. O temporizador não está alternando. Confira o capacitor.

## deeper:passive-or-active

Um buzzer passivo é só uma bobina ou um cristal que se mexe quando a tensão muda. A altura do som vem do sinal, então um único buzzer pode tocar muitas notas. Um buzzer ativo tem o próprio oscilador e sempre toca uma nota só. Um passivo custa menos para fazer, e precisa de uma fonte de sinal, como um 555 ou o tone() de uma placa.
