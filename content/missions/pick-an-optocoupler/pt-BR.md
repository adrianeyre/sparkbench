## title

Escolha um optoacoplador

## summary

Um optoacoplador passa um sinal por luz, então não há fio entre os dois lados.

## complete

O botão acendeu um LED minúsculo dentro do chip. A luz dele ligou um transistor do outro lado, que acendeu o seu LED. O TLP521, o LTV817, o 4N25 e o 4N35 fazem isso. O 4N25 e o 4N35 têm seis pinos, então confira onde estão os pinos de saída.

## step:add-chip

Um **botão de pressão** e um resistor de 1 kΩ estão prontos do lado da entrada. Adicione um chip **optoacoplador** sobre a lacuna do meio, ao lado deles. Qualquer um serve: um TLP521, um LTV817, um 4N25 ou um 4N35.

## step:add-led

Adicione um **resistor** de 1 kΩ e um **LED** verde do lado + até a saída do chip. Pressione **Executar** e segure o botão com **Pressionar e segurar**. O LED acende.

## hint:needs-chip

Arraste o chip optoacoplador da gaveta **Peças** para a lacuna do meio.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:needs-led

Arraste um LED da gaveta **Peças**.

## hint:led-off-when-pressed

O LED está apagado. Segure o botão e confira se a perna curta do LED se liga ao pino de saída do chip.

## deeper:isolation

Os dois lados de um optoacoplador são **isolados**: só a luz atravessa a lacuna. Isso impede que um lado ruidoso ou de alta tensão danifique um lado delicado. O 4N35 passa mais corrente que o 4N25, para a mesma corrente de entrada.
