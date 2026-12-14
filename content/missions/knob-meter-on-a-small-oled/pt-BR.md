## title

Medidor com botão em um OLED pequeno

## summary

Um botão define um número de 0 a 1023. Mostre-o em um OLED fino de apenas 32 pontos de altura, com uma barra que se enche de acordo.

## complete

A telinha segue o botão. Qualquer OLED com esta ligação funcionaria: todos compartilham quatro fios, alimentação, terra, SCL e SDA, e o Programa escolhe o tamanho da tela.

## step:add-oled

A placa tem um Programa em **C**, e um botão já está ligado ao **A0**. Selecione a placa para ler o Programa.

Coloque uma **tela OLED (128×32)**. Qualquer OLED pequeno da gaveta **Peças** serve, mas use este. Ligue **GND** a **GND**, **VCC** a **5V**, **SDA** a **A4** e **SCL** a **A5**.

## step:turn-it

Aperte **Executar**. O número e a barra seguem o botão. Gire o botão até o máximo: a barra enche a tela.

## tip:turn-it

Aperte **Executar** e depois gire o botão para cima.

## hint:needs-oled

Arraste uma **tela OLED (128×32)** da gaveta **Peças**.

## hint:oled-not-wired

O OLED precisa de quatro fios: **GND** em **GND**, **VCC** em **5V**, **SDA** em **A4** e **SCL** em **A5**.

## hint:oled-blank

A tela ainda não mostra nada. Confira se **SDA** e **SCL** não estão trocados e depois aperte **Executar**.

## deeper:sizes

O OLED 128×32 tem 128 pontos de largura e 32 de altura: metade da altura do comum 128×64. Ele usa o mesmo chip e os mesmos quatro fios. Só o Programa muda: ele diz 32 em vez de 64.
