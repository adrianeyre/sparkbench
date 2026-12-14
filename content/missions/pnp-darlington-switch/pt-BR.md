## title

Chave com Darlington PNP

## summary

Um Darlington PNP chaveia no lado +. Puxe a base dele para baixo e uma corrente grande flui.

## complete

Sua chave Darlington funciona. A base é mantida em nível alto, então o LED começa apagado. O botão puxa a base para baixo, e o enorme ganho do Darlington deixa passar cerca de 15 mA pelo LED. Um TIP127 ou o Darlington PNP simples fariam este trabalho.

## step:add-darlington

Adicione um **Transistor Darlington PNP**. Um **TIP127** é um bom começo. O **Darlington PNP** simples também serve. O emissor (E) vai ao fio vermelho. A base (B) vai entre os dois resistores de 10 kΩ. O coletor (C) vai junto ao resistor do LED. Pressione **Executar**. O LED continua apagado.

## step:add-button

Adicione um **botão de pressão** do resistor de 10 kΩ de baixo até o fio preto. Pressione **Executar** e segure-o com **Pressionar e segurar**. A base é puxada para baixo e o LED acende.

## hint:needs-darlington

Arraste um transistor Darlington PNP da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:emitter-not-to-plus

O emissor (E) de um PNP vai a +. Coloque-o na coluna do fio vermelho.

## hint:base-not-to-divider

A base (B) precisa estar na mesma coluna que o ponto entre os dois resistores de 10 kΩ.

## hint:collector-not-to-led

O coletor (C) precisa estar na mesma coluna que o resistor do LED.

## hint:led-on-too-soon

O LED está aceso antes de o botão ser pressionado. Confira as pernas: emissor em +, base entre os dois resistores.

## hint:needs-button

Arraste um botão de pressão da gaveta **Peças**.

## hint:led-current

A corrente do LED ainda não está certa.

## hint:led-off

O LED está apagado. Segure o botão com **Pressionar e segurar**.

## deeper:mirror

Um Darlington PNP é o espelho de um NPN: um TIP127 forma par com um TIP122. Os dois suportam até 5 A, e os dois precisam de cerca de 1,4 V entre o emissor e a base para ligar.
