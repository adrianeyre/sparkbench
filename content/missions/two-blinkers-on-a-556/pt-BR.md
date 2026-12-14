## title

Dois pisca-piscas em um 556

## summary

Um 556 contém dois temporizadores 555. Dois chips podem fazer este trabalho, e cada metade pisca o seu próprio LED.

## complete

As duas metades estão piscando. Elas dividem a alimentação, mas cada uma tem seus próprios resistores e capacitor, então cada uma mantém o seu tempo. Um 556 ou um ICM7556 poderia fazer este trabalho.

## step:add-chip

Dois conjuntos de resistores estão prontos, um para cada temporizador. Adicione um **temporizador duplo**. Um **556** é um bom começo. Um **ICM7556** também serve. O pino 14 vai ao fio vermelho e o pino 7 ao fio preto. Os pinos 4 e 10 também vão ao fio vermelho. O temporizador um usa os pinos 1, 2, 5 e 6. O temporizador dois usa os pinos 8, 9, 12 e 13.

## step:add-capacitors

Adicione dois **capacitores**, um no fim de cada resistor longo, até o fio preto. Cada perna + fica junto ao seu resistor. Selecione cada um e defina a **Capacitância** como 22 µF. Adicione também os dois **LEDs**, de cada resistor de 470 Ω até o fio preto. Pressione **Executar** e veja os dois piscarem.

## hint:needs-chip

Arraste um temporizador duplo da gaveta **Peças**. Um 556 é uma boa escolha.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:no-power

O pino 14 deve dividir a coluna com o fio vermelho.

## hint:no-ground

O pino 7 deve dividir a coluna com o fio preto.

## hint:first-timer-wrong

O pino 1, o pino de descarga do primeiro temporizador, deve dividir a coluna com o resistor de 1 kΩ.

## hint:needs-two-capacitors

Adicione dois capacitores, um para cada temporizador.

## hint:needs-two-leds

Adicione dois LEDs, um para cada temporizador.

## hint:first-cap-plus

A perna + de um capacitor deve se juntar à ponta do resistor de 22 kΩ, no pino de limiar do primeiro temporizador (pino 2).

## hint:second-cap-plus

A perna + de um capacitor deve se juntar à ponta do resistor de 47 kΩ, no pino de limiar do segundo temporizador (pino 12).

## hint:keep-running

Deixe rodando alguns segundos para ver os LEDs piscarem.

## hint:never-on

O LED não acendeu. Confira se a perna longa está junto ao resistor.

## hint:never-off

O LED continua aceso. Confira se os capacitores estão em 22 µF.

## deeper:two-halves

Um 556 são dois temporizadores 555 em um chip, com alimentação compartilhada. O primeiro tem um resistor de 22 kΩ, então pisca cerca de duas vezes mais rápido que o segundo, que tem um resistor de 47 kΩ. O ICM7556 é a versão CMOS de baixo consumo, com as mesmas pernas.
