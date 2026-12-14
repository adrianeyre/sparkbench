## title

Escolha um diodo

## summary

Muitos diodos deixam a corrente passar em um só sentido. Coloque um na frente de um LED e veja quanto isso custa.

## complete

O diodo deixou o LED acender, e gastou um pouco da tensão da bateria. Diodos de silício como o 1N4004, o 1N4007 e o 1N914 usam cerca de 0,7 V. Diodos Schottky e o diodo de germânio usam menos. Se a bateria estivesse ao contrário, qualquer um deles a bloquearia.

## step:add-diode

Um resistor de 470 Ω e um LED estão na placa. Adicione um **diodo** do fio vermelho ao resistor, com a faixa voltada para o resistor. Um **1N4007** é um bom começo. Um **1N4004**, **1N914**, **UF4007**, **diodo Schottky** ou **diodo de germânio** também serve.

## step:light-led

Adicione o **LED** depois do resistor, com a perna longa perto do resistor e a perna curta no −. Pressione **Executar**. O LED acende, e o diodo gasta um pouco da tensão.

## hint:needs-diode

Arraste um diodo da gaveta **Peças** para a placa. Qualquer tipo serve.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:diode-not-in-place

O diodo precisa apontar do + para o resistor: a faixa dele (o cátodo) perto do resistor.

## hint:needs-led

Arraste um LED da gaveta **Peças** para a placa.

## hint:led-not-in-place

O diodo, o resistor e o LED precisam formar um só laço: +, diodo, resistor, LED, −.

## hint:led-current

A corrente do LED ainda não está certa.

## hint:led-dark

O LED está apagado. Confira se o diodo e o LED estão no sentido certo.

## hint:diode-drop

A tensão do diodo não é a que esperamos.

## hint:diode-backwards

O diodo não está conduzindo. A faixa dele (o cátodo) precisa ficar voltada para o resistor, longe da bateria.

## hint:diode-too-much

O diodo gasta tensão demais. Ele está no sentido certo?

## deeper:diode-families

Um diodo retificador de silício (1N4004, 1N4007) usa cerca de 0,7 V e é feito para potência. Um pequeno diodo de sinal (1N914) usa quase o mesmo, mas chaveia mais rápido. Um diodo rápido (UF4007) chaveia ainda mais rápido. Um diodo Schottky (1N5822, BAT85) desperdiça só de 0,2 a 0,4 V, então combina com tensões baixas. Um diodo de germânio usa cerca de 0,3 V. Todos bloqueiam a corrente no sentido errado.
