## title

Quatro teclas, quatro lâmpadas

## summary

Um teclado 1×4 tem um fio comum e um fio para cada tecla. Cada tecla acende a lâmpada ao lado dela.

## complete

Cada tecla acendeu o próprio LED. O fio comum vai ao terra, e cada fio de tecla vai a um pino com pull-up. Apertar uma tecla liga o pino dela ao terra, então o pino lê baixo.

## step:start-board

Uma placa **microcontrolador**, um **teclado 1×4** e quatro LEDs estão ligados. Pressione **Executar**. Os LEDs ficam apagados.

## step:press-key

Selecione o **teclado** e aperte a tecla **3**. A placa imprime “Key 3” e o terceiro LED acende.

## tip:start-board

Pressione **Executar**.

## tip:press-key

Selecione o teclado e aperte a tecla 3.

## hint:needs-keys

O teclado está faltando. Arraste um **teclado de membrana 1×4** da gaveta **Peças** para a bancada e ligue-o à placa.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:led-lit-early

Um LED está aceso antes de qualquer tecla ser apertada. Confira os fios do teclado.

## hint:key-not-seen

A placa não viu a tecla. Pressione **Executar**, depois selecione o teclado e aperte a tecla **3**. Confira os cinco fios.

## deeper:pull-up

Os pinos da placa estão configurados como INPUT_PULLUP, o que puxa cada um para 5 V com um resistor grande dentro do chip. Uma tecla apertada liga o pino ao terra, e o terra vence. Então o pino lê **baixo** enquanto a tecla está apertada.
