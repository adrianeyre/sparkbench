## title

Solde uma luz em uma placa perfurada

## summary

Uma placa perfurada não tem ligações escondidas. Solde um resistor e um LED nela, ligue as ilhas deles e acenda o LED.

## complete

Seu LED brilha. Em uma placa perfurada, nada está ligado até você ligar. As soldas fixam cada perna à sua ilha. As pontes de solda ligam uma ilha à seguinte. A corrente foi da bateria, passou pelo resistor e pelo LED, e voltou.

## step:solder-resistor

Uma **placa perfurada** é uma placa de ilhas de cobre. Ao contrário de uma protoboard, nenhuma ilha é ligada por dentro. O fio vermelho da bateria termina na ilha **b1**. O resistor fica nas ilhas **a1** e **a5**.

Selecione o resistor e pressione **Soldar** para fixar as duas pernas. Depois escolha a ferramenta **Ponte de solda** e clique na ilha **b1** e depois na ilha **a1**. Isso liga o fio vermelho ao resistor. Pressione **Ponte de solda** de novo para parar.

## tip:solder-resistor

Selecione o resistor, pressione **Soldar** e depois use a ferramenta **Ponte de solda** para ligar a ilha b1 à ilha a1.

## step:join-led

O LED fica nas ilhas **a6** e **a7**. A perna longa (o ânodo) está em **a6**. Selecione o LED e pressione **Soldar**. Depois use a ferramenta **Ponte de solda** para ligar a ilha **a5** à ilha **a6**. O resistor agora alimenta o LED.

## tip:join-led

Selecione o LED, pressione **Soldar** e depois use a ferramenta **Ponte de solda** para ligar a ilha a5 à ilha a6.

## step:close-loop

Sobrou um fio: o fio preto da bateria termina na ilha **b7**. Use a ferramenta **Ponte de solda** para ligar a ilha **a7** à ilha **b7**. Isso fecha o laço.

## tip:close-loop

Use a ferramenta **Ponte de solda** para ligar a ilha a7 à ilha b7.

## step:run-it

Pressione **Executar**. O LED deve brilhar. Um LED fica bem com uma corrente entre 5 e 20 mA.

## tip:run-it

Pressione **Executar**. Se não brilhar, confira se todas as pernas estão soldadas.

## hint:resistor-not-joined

O fio vermelho precisa alcançar o resistor. Solde as duas pernas do resistor e depois faça uma ponte da ilha b1 até a ilha a1.

## hint:led-not-joined

O resistor e o LED precisam estar ligados. Solde as pernas do LED e depois faça uma ponte da ilha a5 até a ilha a6.

## hint:loop-not-closed

O laço ainda não está fechado. Faça uma ponte da ilha a7 até a ilha b7 e confira se a perna curta do LED está soldada.

## hint:led-current

A corrente no LED ainda não está na faixa segura.

## hint:led-dark

Quase nenhuma corrente flui. Pressione **Executar** e confira se todas as pernas estão soldadas.

## hint:too-bright

Corrente demais está fluindo. Selecione o resistor e escolha um valor maior, como 470 Ω.

## deeper:why-solder

Em uma protoboard, presilhas elásticas seguram cada perna e ligam os furos em uma faixa. É rápido, mas não é duradouro. Em uma placa perfurada, a solda derretida é cola e fio ao mesmo tempo. Uma solda prende uma perna à sua ilha para sempre, e uma ponte leva corrente de uma ilha à seguinte.

Solda é uma mistura de metais que derrete com pouco calor. Ela escorre sobre o cobre e endurece. Uma boa solda é brilhante. Uma fosca e esburacada pode não conduzir corrente, o que se chama solda fria.
