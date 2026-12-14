## title

O que cada entrada lê em repouso?

## summary

Teclados e módulos de entrada puxam um fio para um lado quando pressionados. Diga o que cada um lê em repouso.

## question:keypad-1x4-rest

Um teclado 1×4 tem o fio COM em −. A tecla 1 tem um pull-up de 10 kΩ para uma alimentação de 5 V. Nenhuma tecla está pressionada. Qual é a tensão em K1?

## explain:keypad-1x4-rest

Sem nenhuma tecla pressionada, nada liga K1 a −. O pull-up o mantém em 5 V. Uma tecla pressionada o puxaria para 0 V.

## question:keypad-4x4-rest

Um teclado 4×4 tem a linha 1 puxada para 5 V por um resistor de 10 kΩ. A coluna 1 está em −. Nenhuma tecla está pressionada. Qual é a tensão em R1?

## explain:keypad-4x4-rest

Cada tecla é uma chave entre uma linha e uma coluna. Sem nenhuma pressionada, a linha 1 não está ligada à coluna 1. O pull-up mantém R1 em 5 V.

## question:keypad-3x4-rest

Um teclado 3×4 tem a linha 2 puxada para 5 V por um resistor de 10 kΩ. A coluna 3 está em −. Nenhuma tecla está pressionada. Qual é a tensão em R2?

## explain:keypad-3x4-rest

Uma tecla liga a linha dela à coluna dela só enquanto está pressionada. Em repouso, o pull-up mantém R2 em 5 V. Pressionar a tecla 6 o puxaria para 0 V.

## question:nav-rest

Uma chave de 5 direções tem COM em −. O pino UP dela tem um pull-up de 10 kΩ para 5 V. Ninguém a empurra. Qual é a tensão em UP?

## explain:nav-rest

Empurrar UP liga o pino dela a COM, que está em 0 V. Ninguém empurra, então o pull-up mantém o pino em 5 V.

## question:joystick-centre

Um módulo de joystick está numa alimentação de 5 V, com a alavanca no meio. Qual é a tensão em VRx?

## explain:joystick-centre

Cada eixo é um potenciômetro com a alavanca no cursor. No meio, o cursor está na metade do caminho, então VRx é metade de 5 V: 2,5 V.

## question:ad-keypad-rest

Um teclado AD está numa alimentação de 5 V. Nenhum botão está pressionado. Qual é a tensão em OUT?

## explain:ad-keypad-rest

OUT é puxado para a alimentação por 2 kΩ. Sem nenhum botão pressionado, nada o puxa para baixo, então OUT fica em 5 V. Cada botão o puxaria para uma tensão mais baixa só dele.

## question:encoder-rest

Um encoder rotativo está numa alimentação de 5 V. O botão dele está parado. Qual é a tensão no pino CLK dele?

## explain:encoder-rest

O encoder tem um pull-up de 10 kΩ em CLK. Enquanto o botão está parado, nada puxa CLK para baixo, então ele lê 5 V.
