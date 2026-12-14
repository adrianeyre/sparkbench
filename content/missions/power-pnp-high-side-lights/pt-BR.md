## title

Luzes no lado alto com PNP de potência

## summary

Um transistor PNP de potência liga cargas pelo lado +. Use um para acender dois LEDs ao mesmo tempo.

## complete

Suas luzes funcionam. A base é mantida em nível alto, então elas começam apagadas. O botão puxa a base para baixo, e o transistor PNP de potência deixa a corrente fluir de + para os dois LEDs. Um TIP32C, um TIP42C ou um BD140 fariam esse trabalho.

## step:add-pnp

Adicione um **transistor PNP de potência**. Um **TIP32C** é um bom começo. Um **TIP42C** ou **BD140** também serve. O emissor (E) vai ao fio vermelho. A base (B) vai entre os dois resistores de 4,7 kΩ. O coletor (C) vai onde os dois resistores de 470 Ω se encontram. Pressione **Executar**. Os LEDs ficam apagados.

## step:add-button

Adicione um **botão de pressão** do resistor de 4,7 kΩ de baixo até o fio preto. Pressione **Executar** e segure com **Pressionar e segurar**. Os dois LEDs acendem.

## hint:needs-pnp

Arraste um transistor PNP de potência da gaveta **Peças**. Um TIP32C é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:emitter-not-to-plus

O emissor (E) de um PNP vai a +. Coloque-o na coluna do fio vermelho.

## hint:base-not-to-divider

A base (B) precisa dividir coluna com o ponto entre os dois resistores de 4,7 kΩ.

## hint:collector-not-to-leds

O coletor (C) precisa dividir coluna com os resistores de 470 Ω dos LEDs.

## hint:led-on-too-soon

Os LEDs estão acesos antes de o botão ser pressionado. Confira as pernas: emissor em +, base nos resistores.

## hint:needs-button

Arraste um botão de pressão da gaveta **Peças**.

## hint:led-current

A corrente dos LEDs ainda não está certa.

## hint:led-off

Os LEDs estão apagados. Segure o botão com **Pressionar e segurar**.

## deeper:complementary

Um NPN de potência e um PNP de potência formam um **par complementar**: o TIP31C e o TIP32C, o TIP41C e o TIP42C, o BD139 e o BD140. Um liga pelo lado − e o outro pelo lado +. Junte os dois e um circuito pode empurrar corrente para fora e puxá-la de volta.
