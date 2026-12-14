## title

Escolha um disco piezo

## summary

Um disco piezo precisa de quase nenhuma corrente. Um temporizador 555 pode acionar um tweeter piezo ou um disco piezo grande sem nenhum transistor.

## complete

Os dois discos soam a partir da saída do temporizador. Um disco piezo é um cristal que se curva quando a tensão muda, então ele quase não puxa corrente. O disco grande tem mais cristal e dá uma nota mais grave e mais alta que o tweeter.

## step:add-piezo

O temporizador 555 está pronto. Coloque um **disco piezo** da saída do temporizador (pino 3) até o trilho −. Um **tweeter piezo** é um bom começo. Pressione **Executar**.

## step:add-second

Coloque um **disco piezo grande** ao lado do primeiro, com as pernas nas mesmas duas colunas. Os dois discos dividem o sinal do temporizador. Pressione **Executar**.

## hint:needs-piezo

Arraste um **disco piezo**, como um tweeter piezo, da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:piezo-not-on-output

A perna + do disco precisa ficar na mesma coluna que o pino 3 do temporizador.

## hint:piezo-not-to-minus

A perna − do disco precisa ir ao trilho −.

## hint:keep-running

Deixe o Circuito executando um pouco mais.

## hint:no-sound

O disco nunca recebe uma tensão alta. Verifique se ele está no pino 3.

## hint:stuck-on

A tensão do disco nunca cai. Verifique o capacitor do temporizador.

## hint:needs-second

Arraste um segundo **disco piezo** da gaveta **Peças**.

## hint:discs-not-parallel

Os dois discos precisam dividir as mesmas duas colunas.

## hint:second-not-to-minus

A perna − do segundo disco também precisa chegar ao trilho −.

## deeper:a-tiny-capacitor

Um disco piezo age como um pequeno capacitor que também se curva. O disco grande tem cerca de 60 nF e o tweeter menos. O 555 carrega e descarrega essa capacitância, então só flui uma corrente minúscula. Por isso não é preciso transistor.
