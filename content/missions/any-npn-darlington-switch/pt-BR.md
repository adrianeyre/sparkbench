## title

Chave com Darlington NPN

## summary

Um transistor Darlington tem dois transistores em um só encapsulamento. Use um para ligar um LED com um botão.

## complete

Sua chave Darlington funciona. Dois transistores em um encapsulamento dão um ganho enorme, então uma corrente de base pequena liga o LED. Um MPSA13, um TIP122 ou o Darlington NPN simples fariam esse trabalho. Um Darlington precisa de cerca de 1,4 V na base e nunca liga totalmente.

## step:add-darlington

Adicione um **transistor Darlington NPN**. Um **MPSA13** é um bom começo. Um **TIP122** ou o **Darlington NPN** simples também serve. O emissor (E) vai ao fio preto. A base (B) vai junto ao resistor de 10 kΩ. O coletor (C) vai junto à perna curta do LED.

## step:add-button

Adicione um **botão de pressão** do fio vermelho ao resistor de 10 kΩ. Pressione **Executar** e segure-o com **Pressionar e segurar**. O LED acende.

## hint:needs-darlington

Arraste um transistor Darlington NPN da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:emitter-not-to-minus

O emissor (E) precisa estar na mesma coluna que o fio preto, para se ligar a −.

## hint:base-not-to-resistor

A base (B, a perna do meio) precisa estar na mesma coluna que o resistor de 10 kΩ.

## hint:collector-not-to-led

O coletor (C) precisa estar na mesma coluna que a perna curta do LED.

## hint:needs-button

Arraste um botão de pressão da gaveta **Peças**.

## hint:led-current

A corrente do LED ainda não está certa.

## hint:led-off

O LED está apagado. Segure o botão com **Pressionar e segurar**. Confira se o botão liga o fio vermelho ao resistor de 10 kΩ.

## deeper:gain

Um Darlington tem um ganho de milhares, então pode ligar uma carga grande com uma corrente minúscula. O preço é a tensão: duas quedas base–emissor, cerca de 1,4 V. O TIP122 também tem pequenos resistores por dentro, então precisa de mais corrente de base que um MPSA13. Por isso esta Missão usa 10 kΩ e não 1 MΩ. O TIP122 aguenta 5 A.
