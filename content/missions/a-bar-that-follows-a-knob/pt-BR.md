## title

Uma barra que segue um botão

## summary

Uma fita de 8 LEDs endereçáveis forma um gráfico de barras. Quanto mais você gira o botão, mais LEDs acendem.

## complete

A barra segue o botão. A fita é uma longa corrente de LEDs em um único fio de dados. Fitas mais longas funcionam do mesmo jeito, mas precisam de muito mais corrente da alimentação.

## step:add-strip

Uma fonte USB leva 5 V ao trilho vermelho, e um botão já está ligado ao **A0**. A placa tem um Programa em **C** que acende uma barra. Selecione a placa para lê-lo.

Adicione a **fita de LED RGB**, com um **resistor de 330 Ω** de **D6** até o **DIN** dela. Adicione um **capacitor de 1000 µF** entre os trilhos. Ligue o **VCC** da fita ao **+** e o **GND** ao **−**.

## step:turn-it

Pressione **Executar**. Com o botão no meio, cerca de metade dos LEDs acende em uma barra verde. Gire o botão para cima e para baixo: a barra cresce e encolhe.

## tip:turn-it

Pressione **Executar** e depois gire o botão.

## hint:needs-strip

Arraste uma **fita de LED RGB** da gaveta **Peças**.

## hint:strip-not-powered

A fita precisa de **VCC** no trilho vermelho **+** e **GND** no trilho azul **−**.

## hint:needs-capacitor

Adicione um **capacitor de 1000 µF** entre os trilhos: **+** ao **+**, **−** ao **−**.

## hint:strip-dark

Poucos LEDs estão acesos. Confira se o pino do meio do botão vai ao **A0**. Confira se o **resistor de 330 Ω** vai de **D6** ao **DIN**, e não ao **DOUT**.

## deeper:current

Cada LED pode puxar cerca de 60 mA no branco total. Oito LEDs poderiam puxar quase meio ampère, e uma fita de 60 LEDs poderia puxar 3,6 A. O Programa define um brilho baixo, e fitas longas precisam da própria fonte de alimentação, não da placa.
