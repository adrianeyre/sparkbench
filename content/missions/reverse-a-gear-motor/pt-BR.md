## title

Inverta um motor com redução

## summary

Um chip de ponte H, como o SN754410 ou o L293D, deixa um motor girar nos dois sentidos. Duas chaves escolhem para frente ou para trás.

## complete

O chip troca para você as duas ligações do motor. Uma chave manda a corrente pelo motor num sentido, e a outra manda no sentido contrário. Um chip de ponte H como o SN754410 ou o L293D é como a maioria dos carrinhos de brinquedo e robôs anda de ré.

## step:add-driver

Coloque um **chip driver de ponte H**. Um **SN754410** é um bom começo; um **L293D** é igual por dentro. Coloque-o atravessando o vão central. Os pinos 1, 8 e 16 dele vão perto do fio vermelho e o pino 4 perto do fio preto. Os pinos 2 e 7 vão para as duas chaves.

## step:add-motor

Coloque um **motor com redução** entre os pinos 3 e 6 do chip. Pressione **Executar**, selecione a chave da esquerda e marque **Chave ligada**: o motor gira para frente.

## step:go-backwards

Desligue a chave da esquerda. Selecione a chave da direita e marque **Chave ligada**. A corrente pelo motor flui no sentido contrário, então ele gira para trás.

## tip:go-backwards

Desligue a chave da esquerda, depois selecione a chave da direita e marque **Chave ligada**.

## hint:needs-driver

Arraste um **SN754410** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:enable-not-high

O pino 1 (o pino de habilitação) precisa ficar na mesma coluna que o fio vermelho.

## hint:power-not-high

O pino 16 precisa ficar na mesma coluna que o fio vermelho.

## hint:ground-not-low

O pino 4 precisa ficar na mesma coluna que o fio preto.

## hint:input-not-on-button

O pino 2 precisa ficar na mesma coluna que a chave da esquerda.

## hint:needs-motor

Arraste um **motor com redução** da gaveta **Peças**.

## hint:motor-not-on-out1

A perna + do motor precisa ficar na mesma coluna que o pino 3 do chip.

## hint:motor-not-on-out2

A perna − do motor precisa ficar na mesma coluna que o pino 6 do chip.

## hint:forward-current

O motor ainda não recebe a corrente certa.

## hint:motor-still

O motor não gira. Selecione a chave da esquerda e marque **Chave ligada**.

## hint:backward-volts

O motor ainda não gira para trás.

## hint:wrong-way

O motor ainda gira para frente. Desligue a da esquerda e ligue a da direita.

## deeper:the-h

O chip tem quatro chaves em volta do motor, desenhadas como a letra H. Feche a de cima à esquerda e a de baixo à direita e a corrente vai num sentido pelo motor. Feche o outro par e ela vai no outro sentido.

## deeper:two-chips

O L293D e o SN754410 têm os mesmos pinos. O SN754410 aguenta um pouco mais de corrente e perde um pouco menos de tensão. Então você pode trocar um pelo outro.
