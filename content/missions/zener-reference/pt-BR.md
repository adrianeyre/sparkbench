## title

Uma referência Zener

## summary

Um diodo Zener mantém uma tensão estável. Cada Zener tem seu próprio valor, como 3,3 V, 5,1 V ou 12 V.

## complete

O Zener manteve uma tensão estável sobre ele, e o resistor ficou com o resto dos 18 V. Cada Zener mantém o próprio número: um de 3,3 V mantém cerca de 3,3 V, um de 12 V cerca de 12 V. Um diodo TVS é um Zener resistente que protege um circuito contra picos de tensão.

## step:add-zener

A fonte é uma **fonte CC** definida em 18 V. Um resistor de 470 Ω leva a uma coluna vazia. Adicione um **diodo Zener** dessa coluna ao −, ao contrário: a faixa dele vai para o resistor. Um **Zener de 5,1 V** é um bom começo. Um Zener de **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V** ou um **diodo TVS** também serve. Pressione **Executar**.

## step:add-led

Adicione o **LED** depois do resistor de 1 kΩ. A perna longa dele fica perto do resistor. Pressione **Executar**. O LED brilha com a tensão estável que o Zener cria.

## hint:needs-zener

Arraste um diodo Zener da gaveta **Peças** para a placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:zener-not-to-minus

A ponta lisa do Zener (o ânodo) precisa ir ao trilho −.

## hint:zener-not-to-resistor

A faixa do Zener (o cátodo) precisa dividir uma coluna com o resistor de 470 Ω.

## hint:zener-current

A corrente do Zener ainda não está certa.

## hint:zener-not-holding

O Zener não está conduzindo no sentido inverso. A faixa dele precisa ficar voltada para o resistor, e a fonte precisa ser de 18 V.

## hint:zener-voltage

A tensão no Zener ainda não está certa.

## hint:zener-high

A tensão está alta demais. O Zener está no sentido certo?

## hint:needs-led

Arraste um LED da gaveta **Peças** para a placa.

## hint:led-not-in-place

O LED vai do resistor de 1 kΩ ao −, com a perna longa perto do resistor.

## hint:led-current

A corrente do LED ainda não está certa.

## hint:led-dark

O LED está apagado. Ele está no sentido certo?

## hint:supply-not-18

Selecione a fonte e defina a **Tensão** dela como 18 V.

## deeper:zener-share

Ao contrário, um Zener age como qualquer diodo: conduz a cerca de 0,7 V. No sentido certo, ele bloqueia até a tensão sobre ele chegar ao valor nominal, e então conduz forte e mantém essa tensão. O resistor fica com a diferença: para um Zener de 5,1 V em 18 V, o resistor de 470 Ω tem 12,9 V sobre ele, então passam cerca de 27 mA.
