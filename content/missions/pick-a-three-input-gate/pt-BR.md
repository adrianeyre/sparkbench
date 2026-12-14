## title

Escolha uma porta de três entradas

## summary

Uma AND de três entradas só acende um LED quando os três botões são segurados.

## complete

A AND de 3 entradas precisa dos três botões. Segure só dois e o LED continua apagado. O 74HC10 (NAND) e o 74HC27 (NOR) também têm três entradas, mas respondem diferente.

## step:add-chip

Três **botões de pressão** e seus resistores de 10 kΩ estão prontos. Adicione um chip de porta de três entradas sobre o vão do meio. Esta missão usa a AND, o 74HC11. O 74HC10 e o 74HC27 estão no mesmo grupo.

## step:add-led

Adicione um **resistor** de 330 Ω e um **LED** verde da saída do chip até o lado −. Pressione **Executar** e segure os três botões. O LED acende.

## hint:needs-gate

Arraste o chip da porta de 3 entradas da gaveta **Peças** para o vão do meio.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o fio que os liga.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:led-off-when-it-should-be-on

O LED está apagado. Segure os três botões e confira se o chip é o da AND (74HC11).

## deeper:wider

Uma porta com mais entradas só faz mais perguntas. A NAND de 3 entradas só fica em nível baixo quando as três estão em nível alto. A NOR de 3 entradas só fica em nível alto quando as três estão em nível baixo.
