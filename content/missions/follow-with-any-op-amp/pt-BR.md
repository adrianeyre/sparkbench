## title

Seguidor com qualquer amplificador operacional

## summary

Muitos amplificadores operacionais simples fazem o mesmo trabalho. Use qualquer um para copiar a tensão de um botão e acender um LED.

## complete

Seu seguidor funciona. O amplificador operacional copia a tensão do botão para a saída, e o LED pega a corrente do amplificador operacional, não do botão. Um 741, um TL071, um OP07 ou um CA3140 fariam esse trabalho.

## step:add-op-amp

Adicione um **amplificador operacional** simples. O clássico **741** é um bom começo. Um **TL071**, **OP07** ou **CA3140** também serve. A entrada + vai perto da perna do meio do botão. Depois adicione um **Fio** da saída até a entrada −. Isso é a **realimentação**. Pressione **Executar**. A saída copia o botão: cerca de 4,5 V.

## step:add-led

Adicione um **LED** do resistor de 330 Ω até o fio preto. A perna longa fica voltada para o resistor. Selecione o botão e defina a **Posição do botão** como 0,7. Pressione **Executar**. A saída continua copiando o botão, e o LED acende.

## hint:needs-op-amp

Arraste um amplificador operacional simples da gaveta **Peças**. Um 741 é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:no-power

O pino de alimentação + do amplificador operacional precisa dividir coluna com o fio vermelho. O pino de alimentação − vai ao fio preto.

## hint:input-not-on-knob

A entrada + do amplificador operacional precisa dividir coluna com a perna do meio do botão, o cursor.

## hint:no-feedback

Ligue a saída do amplificador operacional à entrada − com um Fio.

## hint:output-wrong

A saída não está copiando o botão. Confira o Fio de realimentação e se a **Posição do botão** está no meio.

## hint:led-not-on-output

O resistor e o LED precisam formar uma cadeia da saída do amplificador operacional até o fio preto. A perna longa do LED fica voltada para o resistor.

## hint:output-sags

A saída não está em cerca de 6,3 V. Defina a **Posição do botão** como 0,7 e confira se o LED não está ligado direto ao botão.

## hint:led-current

O LED ainda não está fazendo o que deveria.

## hint:led-dim

O LED está fraco. Gire o botão até 0,7 e pressione **Executar**.

## deeper:single-chips

Esses chips têm todos um amplificador operacional dentro e as mesmas pernas. Por dentro, são diferentes. O 741 é o velho clássico. O TL071 e o CA3140 têm resistência de entrada muito alta, então quase não carregam o botão. O OP07 é feito para erros minúsculos, então continua preciso. Para um LED e um botão, qualquer um funciona.
