## title

Troque a chave PNP

## summary

Um transistor PNP chaveia no lado +. Muitos transistores PNP pequenos fazem o mesmo trabalho.

## complete

Sua chave PNP funciona. A base começa alta, então o LED está apagado. O botão puxa a base para baixo, a corrente sai da base e o LED acende. Um BC557, BC558, BC327, 2N2907, 2N4403, S8550 ou 2N5401 poderia fazer este trabalho.

## step:add-pnp

Adicione um **transistor PNP** pequeno. Um **BC557** é um bom começo. Um **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** ou **2N5401** também serve. O emissor (E) vai ao fio vermelho. A base (B) vai entre os dois resistores de 10 kΩ. O coletor (C) vai junto ao resistor do LED. Pressione **Executar**. O LED fica apagado.

## step:add-button

Adicione um **botão de pressão** do resistor de 10 kΩ de baixo até o fio preto. Pressione **Executar** e segure-o com **Pressionar e segurar**. A base é puxada para baixo e o LED acende.

## hint:needs-pnp

Arraste um transistor PNP pequeno da gaveta **Peças**. Um BC557 é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:emitter-not-to-plus

O emissor (E) de um PNP vai a +. Coloque-o na coluna do fio vermelho.

## hint:base-not-to-divider

A base (B) deve dividir a coluna com o ponto entre os dois resistores de 10 kΩ.

## hint:collector-not-to-led

O coletor (C) deve dividir a coluna com o resistor do LED.

## hint:led-on-too-soon

O LED está aceso antes de o botão ser apertado. Confira as pernas do PNP: emissor em +, base nos resistores.

## hint:needs-button

Arraste um botão de pressão da gaveta **Peças**.

## hint:led-current

A corrente do LED ainda não está certa.

## hint:led-off

O LED está apagado. Segure o botão com **Pressionar e segurar**.

## deeper:pairs

Muitos transistores PNP têm um parceiro NPN do mesmo tamanho e ganho. O BC557 forma par com o BC547, o BC327 com o BC337 e o 2N2907 com o 2N2222. Um par permite montar circuitos que empurram e puxam.
