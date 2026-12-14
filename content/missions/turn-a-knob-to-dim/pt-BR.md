## title

Gire um botão para dimerizar

## summary

Um encoder rotativo gira sem parar com um clique a cada passo. Uma placa conta os cliques e diminui o brilho de um LED.

## complete

Você girou o botão três cliques e a placa contou 3. Um encoder rotativo envia dois sinais de pulso, CLK e DT. A ordem em que eles mudam diz à placa para que lado você girou, e cada clique é uma contagem.

## step:add-encoder

Uma placa **microcontrolador** com um LED amarelo está na placa. Adicione um **encoder rotativo**. Ligue os pinos CLK, DT e SW aos pinos 2, 3 e 4 da placa. Ligue o pino **+** ao pino 5V da placa e o pino GND ao fio preto.

## step:turn-knob

Pressione **Executar** e abra o **Monitor Serial**. Gire o botão três cliques. A placa imprime "Brightness: 3" e o LED brilha mais forte.

## tip:turn-knob

Pressione **Executar**. Abra o **Monitor Serial**. Gire o botão três cliques.

## hint:needs-encoder

Arraste um **encoder rotativo** da gaveta **Peças** para a **Bancada**.

## hint:short-circuit

Os lados + e − estão ligados diretamente. Remova o Fio que liga os dois.

## hint:clk-not-on-pin

O CLK do encoder precisa ser ligado ao pino 2 da placa.

## hint:dt-not-on-pin

O DT do encoder precisa ser ligado ao pino 3 da placa.

## hint:sw-not-on-pin

O SW do encoder precisa ser ligado ao pino 4 da placa.

## hint:vcc-not-on-5v

O pino + do encoder precisa ser ligado ao pino 5V da placa.

## hint:gnd-not-to-minus

O pino GND do encoder precisa ser ligado ao fio preto.

## hint:turn-not-seen

A placa não contou três cliques. Pressione **Executar**, depois selecione o encoder e gire o botão. Confira os cinco fios.

## deeper:quadrature

O encoder tem dois interruptores por dentro que abrem e fecham com um quarto de volta de diferença. Gire para um lado e o CLK muda antes do DT. Gire para o outro e o DT muda primeiro. A placa só precisa ver qual veio primeiro. Isso se chama **quadratura**. Ao contrário de um potenciômetro, um encoder não tem batente nem posição fixa: ele só informa quanto se moveu.
