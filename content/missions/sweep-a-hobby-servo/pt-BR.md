## title

Varrer com um servo de hobby

## summary

Um servo de hobby gira até um ângulo. Um pequeno MG90S ou um grande MG996R fazem o mesmo trabalho a partir de um fio de sinal.

## complete

O servo oscila até 0° e depois até 180°. A placa envia um pulso a cada 20 ms, e a largura do pulso define o ângulo. Um servo pequeno como o MG90S e um forte como o MG996R usam os mesmos três fios. O grande só puxa mais corrente.

## step:add-servo

Adicione um **servo de hobby**. Um **microsservo MG90S** é um bom começo; um **servo com engrenagens de metal MG996R** ou um **servo** simples também serve. A perna de sinal vai ao pino 9 da placa. A perna de alimentação vai perto do fio vermelho e a perna de terra perto do fio preto.

## step:run-it

Pressione **Executar**. O servo oscila de ponta a ponta, uma vez por segundo. Selecione-o para ver a corrente que ele puxa.

## tip:run-it

Pressione **Executar**. O servo oscila até 0°, espera e depois oscila até 180°.

## hint:needs-servo

Arraste um **servo de hobby**, como o microsservo MG90S, da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:signal-not-on-pin

A perna de sinal do servo precisa dividir coluna com o pino 9 da placa.

## hint:power-not-to-plus

A perna de alimentação do servo precisa dividir coluna com o fio vermelho.

## hint:ground-not-to-minus

A perna de terra do servo precisa dividir coluna com o fio preto.

## hint:servo-current

O servo ainda não está puxando a corrente certa.

## hint:servo-still

O servo não está recebendo energia. Confira as três pernas dele.

## hint:program-silent

Pressione **Executar** e espere um momento até o Programa chegar ao outro extremo.

## deeper:pulse-width

Um servo de hobby espera um pulso a cada 20 ms. Um pulso de 0,6 ms significa 0°, 1,5 ms significa o meio e 2,4 ms significa 180°. Por dentro, um pequeno motor gira até um sensor dizer que ele chegou a esse ângulo.

## deeper:big-and-small

O MG90S é um servo pequeno com engrenagens de plástico ou metal. O MG996R é maior e mais forte. Um servo grande pode puxar mais de um ampère quando empurra forte, então dê a ele uma alimentação própria e não o pino de 5 V da placa.
