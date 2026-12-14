## title

Detecte uma linha preta com um TCRT5000

## summary

Um TCRT5000 emite infravermelho para o chão e observa o que volta. Uma linha preta devolve menos.

## complete

Seu detector de linha funciona. O TCRT5000 tem um LED infravermelho e um fototransistor lado a lado. O chão branco devolve muita luz, então o fototransistor conduz e o LED fica apagado. Uma linha preta devolve pouca, o fototransistor para e o transistor NPN acende o LED.

## step:add-sensor

Adicione um **sensor reflexivo TCRT5000**. A perna A vai ao resistor de 220 Ω e a perna K junto ao fio preto. A perna C vai ao resistor pull-up de 10 kΩ e a perna E junto ao fio preto. Pressione **Executar**. O chão é branco, então o LED fica apagado.

## step:cross-the-line

Selecione o sensor e deslize a **Superfície abaixo** para baixo até 5, quase preto. Pouca luz volta e o LED acende.

## tip:cross-the-line

Selecione o sensor e depois deslize a **Superfície abaixo** para baixo enquanto o Circuito está rodando.

## hint:needs-sensor

Arraste um **sensor reflexivo TCRT5000** da gaveta **Peças**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:k-not-to-minus

A perna K do sensor deve dividir a coluna com o fio preto.

## hint:e-not-to-minus

A perna E do sensor deve dividir a coluna com o fio preto.

## hint:sensor-not-in-loop

As pernas do sensor devem encontrar os resistores: A vai ao resistor de 220 Ω e C ao de 10 kΩ.

## hint:led-dark

O LED está aceso, mas o chão é branco. Confira as pernas do sensor.

## hint:led-lit-early

O LED está aceso, mas o chão é branco. Confira as pernas do sensor.

## hint:led-lit

A corrente do LED ainda não está certa.

## hint:surface-still-white

O LED ainda está apagado. Selecione o sensor e deslize a **Superfície abaixo** para baixo, em direção ao preto.

## deeper:distance-matters

O sensor funciona melhor a cerca de 2 ou 3 mm da superfície. Se você o levantar mais, volta menos luz, até de papel branco. É por isso que robôs seguidores de linha fixam os sensores baixos, logo acima do chão.
